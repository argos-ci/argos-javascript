import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  TestModule,
  TestSequencer,
  TestSequencerConstructor,
  TestSpecification,
  Vitest,
} from "vitest/node";
import type * as ArgosCore from "@argos-ci/core";
import {
  getTestFileKey,
  TestDurationsUnavailableError,
  type TestDurations,
} from "@argos-ci/core";

const { getDurations, uploadReporterTestReport } = vi.hoisted(() => ({
  getDurations: vi.fn<(request: object) => Promise<TestDurations | null>>(),
  uploadReporterTestReport: vi.fn(),
}));
// Argos sends the test's durations, and the repository is at `/repo`: the
// shard is planned with the real helpers.
vi.mock("@argos-ci/core", async (importOriginal) => {
  const core = await importOriginal<typeof ArgosCore>();
  return {
    ...core,
    planReporterShard: (input: Parameters<typeof core.planReporterShard>[0]) =>
      core.planShard({
        ...input,
        getDurations: () => getDurations(input),
        getUnits: () => input.getUnits("/repo"),
      }),
    uploadReporterTestReport,
  };
});

import { checkIsBalanced, setupBalancing } from "./balancing";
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
  getTestFileKey({ variant, filePath });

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
    getDurations.mockReset();
    getDurations.mockResolvedValue({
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
    setupBalancing(vitest, () => ({ testReport: { name: "unit" } }));

    const sequencer = createSequencer(vitest);
    // Shard 1 gets `unit` a, shard 2 `browser` a then `unit` b.
    await expect(sequencer.shard([unitA, browserA, unitB])).resolves.toEqual([
      browserA,
      unitB,
    ]);
    expect(getDurations).toHaveBeenCalledWith(
      expect.objectContaining({
        framework: "vitest",
        options: { testReport: { name: "unit" } },
        shard: { index: 2, total: 2 },
        kind: "file",
      }),
    );
    expect(userShard).not.toHaveBeenCalled();
    expect(checkIsBalanced(vitest)).toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it("sorts as the configured sequencer does", async () => {
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    setupBalancing(vitest, () => ({}));
    await expect(createSequencer(vitest).sort([unitA, unitB])).resolves.toEqual(
      [unitB, unitA],
    );
  });

  it("shards as the configured sequencer does when Argos can't balance", async () => {
    getDurations.mockRejectedValue(
      new TestDurationsUnavailableError("Missing Argos parallel nonce."),
    );
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    setupBalancing(vitest, () => ({}));

    await expect(
      createSequencer(vitest).shard([unitA, unitB]),
    ).resolves.toEqual([unitB]);
    expect(checkIsBalanced(vitest)).toBe(false);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "Argos could not balance the shards, Vitest shards the tests itself: Missing Argos parallel nonce.",
      ),
    );
  });

  it("fails the shard when Argos fails on it, as it may on it alone", async () => {
    getDurations.mockRejectedValue(new Error("Internal Server Error (500)"));
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    setupBalancing(vitest, () => ({}));

    await expect(createSequencer(vitest).shard([unitA, unitB])).rejects.toThrow(
      "Argos could not send the test durations",
    );
    expect(userShard).not.toHaveBeenCalled();
  });

  it("asks nothing for a shard of no files", async () => {
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    setupBalancing(vitest, () => ({}));

    await expect(createSequencer(vitest).shard([])).resolves.toEqual([]);
    expect(getDurations).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });

  it("prints the seed of the configured sequencer", () => {
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    // As Vitest tells a random order: from the configured class.
    vitest.getSeed = function (this: Vitest) {
      return this.config.sequence.sequencer === UserSequencer ? 42 : null;
    };
    setupBalancing(vitest, () => ({}));

    expect(vitest.getSeed()).toBe(42);
    expect(vitest.config.sequence.sequencer).not.toBe(UserSequencer);
  });

  it("sets the sequencer up once per run", () => {
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    setupBalancing(vitest, () => ({}));
    const sequencer = vitest.config.sequence.sequencer;
    // The plugin's hook runs for every project.
    setupBalancing(vitest, () => ({}));
    expect(vitest.config.sequence.sequencer).toBe(sequencer);
  });

  it.each([
    { reason: "without shards", shard: undefined },
    { reason: "with one shard", shard: { index: 1, count: 1 } },
  ])("leaves the sequencer alone $reason", ({ shard }) => {
    const vitest = createVitest({ shard });
    setupBalancing(vitest, () => ({}));
    expect(vitest.config.sequence.sequencer).toBe(UserSequencer);
  });

  it("warns once that it needs Vitest 4", () => {
    const vitest = createVitest({
      shard: { index: 1, count: 2 },
      version: "3.2.4",
    });
    setupBalancing(vitest, () => ({}));
    setupBalancing(vitest, () => ({}));
    expect(vitest.config.sequence.sequencer).toBe(UserSequencer);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("it needs Vitest 4 or later."),
    );
  });

  it("reports the balanced shard through the plugin's reporter", async () => {
    const vitest = createVitest({ shard: { index: 1, count: 2 } });
    const plugin = argosVitestPlugin({ uploadToArgos: true, balancing: true });
    (plugin.configureVitest as (context: unknown) => void)({
      vitest,
      project: { config: { root: "/nonexistent", setupFiles: [] } },
    });
    await createSequencer(vitest).shard([unitA, unitB]);

    const [reporter] = vitest.config.reporters as unknown as ArgosReporter[];
    reporter!.onInit(vitest);
    await reporter!.uploadTestReport([] as TestModule[]);
    const [{ createReport }] = uploadReporterTestReport.mock.calls[0] ?? [];
    expect(createReport("/repo").results.extra.argos).toMatchObject({
      balanced: true,
    });
  });
});
