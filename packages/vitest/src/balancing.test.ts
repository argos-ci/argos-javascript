import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  TestSequencer,
  TestSequencerConstructor,
  TestSpecification,
  Vitest,
} from "vitest/node";
import type * as ArgosCore from "@argos-ci/core";
import { getTestCaseKey } from "@argos-ci/core";

const { getTestDurations } = vi.hoisted(() => ({
  getTestDurations: vi.fn(),
}));
// Keys and plans are computed with the real helpers.
vi.mock("@argos-ci/core", async (importOriginal) => ({
  ...(await importOriginal<typeof ArgosCore>()),
  getTestDurations,
  getTestReportRoot: async () => "/repo",
}));

import { setupBalancing } from "./balancing";
import { argosVitestPlugin, type ArgosReporter } from "./plugin";

/** What the user's sequencer does, to tell it apart. */
const userSort = vi.fn(async (files: TestSpecification[]) =>
  [...files].reverse(),
);
const userShard = vi.fn(async (files: TestSpecification[]) => files.slice(-1));

class UserSequencer implements TestSequencer {
  sort = userSort;
  shard = userShard;
}

function createVitest(input: {
  shard?: { index: number; count: number };
  version?: string;
}): Vitest {
  return {
    version: input.version ?? "5.1.2",
    config: {
      shard: input.shard,
      sequence: { sequencer: UserSequencer },
      reporters: [],
    },
  } as unknown as Vitest;
}

function spec(project: string, file: string): TestSpecification {
  return {
    moduleId: `/repo/${file}`,
    project: { name: project },
  } as unknown as TestSpecification;
}

const fileKey = (variant: string, filePath: string) =>
  getTestCaseKey({ variant, filePath, titlePath: [] });

/** The sequencer Vitest builds for the run. */
function createSequencer(vitest: Vitest): TestSequencer {
  const Sequencer = vitest.config.sequence
    .sequencer as TestSequencerConstructor;
  return new Sequencer(vitest);
}

const unitA = spec("unit", "src/a.test.ts");
const browserA = spec("browser", "src/a.test.ts");
const unitB = spec("unit", "src/b.test.ts");

describe("setupBalancing", () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    getTestDurations.mockReset();
    getTestDurations.mockResolvedValue({
      [fileKey("unit", "src/a.test.ts")]: 300,
      [fileKey("browser", "src/a.test.ts")]: 200,
      [fileKey("unit", "src/b.test.ts")]: 100,
    });
    userSort.mockClear();
    userShard.mockClear();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shards by file durations, keyed per Vitest project", async () => {
    const vitest = createVitest({ shard: { index: 2, count: 2 } });
    const onPlanned = vi.fn();
    setupBalancing(vitest, { testReport: { name: "unit" } }, onPlanned);

    const sequencer = createSequencer(vitest);
    // Shard 1 gets `unit` a, shard 2 `browser` a then `unit` b.
    await expect(sequencer.shard([unitA, browserA, unitB])).resolves.toEqual([
      browserA,
      unitB,
    ]);
    expect(getTestDurations).toHaveBeenCalledWith(
      expect.objectContaining({
        framework: "vitest",
        name: "unit",
        shard: { index: 2, total: 2 },
        kind: "file",
      }),
    );
    expect(userShard).not.toHaveBeenCalled();
    expect(onPlanned).toHaveBeenCalledWith(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it("sorts as the configured sequencer does", async () => {
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    setupBalancing(vitest, {}, () => {});
    await expect(createSequencer(vitest).sort([unitA, unitB])).resolves.toEqual(
      [unitB, unitA],
    );
  });

  it("shards as the configured sequencer does when Argos can't balance", async () => {
    getTestDurations.mockRejectedValue(
      new Error("Internal Server Error (500)"),
    );
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    const onPlanned = vi.fn();
    setupBalancing(vitest, {}, onPlanned);

    await expect(
      createSequencer(vitest).shard([unitA, unitB]),
    ).resolves.toEqual([unitB]);
    expect(onPlanned).toHaveBeenCalledWith(false);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "Argos could not balance the shards, Vitest shards the tests itself: Internal Server Error (500)",
      ),
    );
  });

  it("sets the sequencer up once per run", () => {
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    setupBalancing(vitest, {}, () => {});
    const sequencer = vitest.config.sequence.sequencer;
    // The plugin's hook runs for every project.
    setupBalancing(vitest, {}, () => {});
    expect(vitest.config.sequence.sequencer).toBe(sequencer);
  });

  it.each([
    { reason: "without shards", shard: undefined },
    { reason: "with one shard", shard: { index: 1, count: 1 } },
  ])("leaves the sequencer alone $reason", ({ shard }) => {
    const vitest = createVitest({ shard });
    setupBalancing(vitest, {}, () => {});
    expect(vitest.config.sequence.sequencer).toBe(UserSequencer);
  });

  it("warns once that it needs Vitest 4", () => {
    const vitest = createVitest({
      shard: { index: 1, count: 2 },
      version: "3.2.4",
    });
    setupBalancing(vitest, {}, () => {});
    setupBalancing(vitest, {}, () => {});
    expect(vitest.config.sequence.sequencer).toBe(UserSequencer);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("it needs Vitest 4 or later."),
    );
  });

  it("tells the plugin's reporter the shard is balanced", async () => {
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    const plugin = argosVitestPlugin({ uploadToArgos: true, balancing: true });
    (plugin.configureVitest as (context: unknown) => void)({
      vitest,
      project: { config: { root: "/nonexistent", setupFiles: [] } },
    });
    const [reporter] = vitest.config.reporters as unknown as ArgosReporter[];
    expect(reporter?.balanced).toBe(false);

    await createSequencer(vitest).shard([unitA, unitB]);
    expect(reporter?.balanced).toBe(true);
  });
});
