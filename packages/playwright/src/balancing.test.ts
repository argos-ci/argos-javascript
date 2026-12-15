import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  FullConfig,
  Suite,
  TestCase,
  TestRun,
} from "@playwright/test/reporter";
import type * as ArgosCore from "@argos-ci/core";
import {
  getTestCaseKey,
  getTestFileKey,
  TestDurationsUnavailableError,
  type TestDurations,
} from "@argos-ci/core";

const { getDurations } = vi.hoisted(() => ({
  getDurations: vi.fn<(request: object) => Promise<TestDurations | null>>(),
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
  };
});

import { balanceShard } from "./balancing";

type Mode = "parallel" | "serial" | "default";

/** A test by its title, or a describe block. */
type Spec = string | { describe: string; mode?: Mode; specs: Spec[] };

const root = "/repo";

/** The mode `testRun.mode()` answers for each suite. */
let modes: Map<Suite, Mode>;

function createSuite(input: {
  type: Suite["type"];
  titlePath: string[];
  mode: Mode;
  suites: Suite[];
  tests: TestCase[];
}): Suite {
  const suite = {
    type: input.type,
    title: input.titlePath.at(-1),
    suites: input.suites,
    tests: input.tests,
    titlePath: () => input.titlePath,
    allTests: (): TestCase[] => [
      ...input.suites.flatMap((child) => child.allTests()),
      ...input.tests,
    ],
  } as unknown as Suite;
  modes.set(suite, input.mode);
  return suite;
}

/** A file or describe block of `project`, and the tests and blocks in it. */
function createBlock(input: {
  type: "file" | "describe";
  titlePath: string[];
  project: string;
  file: string;
  mode: Mode;
  specs: Spec[];
}): Suite {
  const tests: TestCase[] = [];
  const suites: Suite[] = [];
  for (const spec of input.specs) {
    if (typeof spec === "string") {
      tests.push({
        type: "test",
        title: spec,
        titlePath: () => [...input.titlePath, spec],
        location: { file: `${root}/${input.file}`, line: 1, column: 1 },
        parent: { project: () => ({ name: input.project }) },
        repeatEachIndex: 0,
      } as unknown as TestCase);
    } else {
      suites.push(
        createBlock({
          ...input,
          type: "describe",
          titlePath: [...input.titlePath, spec.describe],
          // Like Playwright, a describe block inherits its parent's mode.
          mode: spec.mode ?? input.mode,
          specs: spec.specs,
        }),
      );
    }
  }
  return createSuite({ ...input, suites, tests });
}

/** A project's suite: its files, in its mode unless a file sets its own. */
function createProject(
  name: string,
  files: Record<string, { mode?: Mode; specs: Spec[] }>,
  mode: Mode = "default",
): Suite {
  return createSuite({
    type: "project",
    titlePath: ["", name],
    mode,
    tests: [],
    suites: Object.entries(files).map(([file, { mode: own, specs }]) =>
      createBlock({
        type: "file",
        titlePath: ["", name, file],
        project: name,
        file,
        mode: own ?? mode,
        specs,
      }),
    ),
  });
}

function createTestRun(): TestRun {
  return {
    mode: (suite: Suite) => modes.get(suite) ?? "default",
    exclude: vi.fn(),
    skipSharding: vi.fn(),
  } as unknown as TestRun;
}

/** The title path of what was excluded, without the root and the project. */
function getExcluded(testRun: TestRun) {
  return vi
    .mocked(testRun.exclude)
    .mock.calls.map(([target]) => target.titlePath().slice(2).join(" › "));
}

const testKey = (filePath: string, titlePath: string[]) =>
  getTestCaseKey({ variant: "main", filePath, titlePath });
const fileKey = (filePath: string) =>
  getTestFileKey({ variant: "main", filePath });

function balance(input: {
  projects: Suite[];
  shard: { index: number; total: number };
  durations: () => Promise<TestDurations | null>;
  /** The config's projects, `main` depending on `setup` by default. */
  configProjects?: { name: string; dependencies: string[] }[];
  testRun?: TestRun;
}) {
  const testRun = input.testRun ?? createTestRun();
  getDurations.mockReset();
  getDurations.mockImplementation(input.durations);
  const balanced = balanceShard({
    config: {
      projects: input.configProjects ?? [
        { name: "setup", dependencies: [] },
        { name: "main", dependencies: ["setup"] },
      ],
    } as unknown as FullConfig,
    suite: { suites: input.projects } as unknown as Suite,
    testRun,
    shard: input.shard,
    options: { testReport: { name: "e2e" } },
  });
  return { balanced, testRun };
}

describe("balanceShard", () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    modes = new Map();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Four files, each running in one worker, and a setup project. */
  function createFiles() {
    return [
      createProject("setup", { "setup.ts": { specs: ["prepare"] } }),
      createProject("main", {
        "a.spec.ts": { specs: ["one", "two"] },
        "b.spec.ts": { specs: ["one"] },
        "c.spec.ts": { specs: ["one"] },
        "d.spec.ts": { specs: ["one"] },
      }),
    ];
  }

  it("keeps the files the shard gets by duration, setup aside", async () => {
    const { balanced, testRun } = balance({
      projects: createFiles(),
      shard: { index: 2, total: 2 },
      durations: async () => ({
        [fileKey("a.spec.ts")]: 1000,
        [fileKey("b.spec.ts")]: 600,
        [fileKey("c.spec.ts")]: 500,
        [fileKey("d.spec.ts")]: 400,
      }),
    });
    await expect(balanced).resolves.toBe(true);
    expect(getDurations).toHaveBeenCalledWith(
      expect.objectContaining({
        framework: "playwright",
        options: { testReport: { name: "e2e" } },
        shard: { index: 2, total: 2 },
        kind: "file",
      }),
    );
    expect(testRun.skipSharding).toHaveBeenCalledTimes(1);
    // Shard 1 gets `a` then `d`, shard 2 `b` then `c`.
    expect(getExcluded(testRun)).toEqual(["a.spec.ts", "d.spec.ts"]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("splits parallel tests, keeping a serial block and its tests together", async () => {
    const { balanced, testRun } = balance({
      projects: [
        createProject(
          "main",
          {
            "x.spec.ts": {
              specs: [
                "fast",
                "slow",
                {
                  describe: "checkout",
                  mode: "serial",
                  specs: ["pay", "ship"],
                },
              ],
            },
          },
          "parallel",
        ),
      ],
      shard: { index: 2, total: 2 },
      // `pay` and `ship` are unknown: each counts as the median, 300.
      durations: async () => ({
        [testKey("x.spec.ts", ["fast"])]: 100,
        [testKey("x.spec.ts", ["slow"])]: 300,
      }),
    });
    await expect(balanced).resolves.toBe(true);
    expect(getDurations).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "test" }),
    );
    // Shard 1 gets `checkout` (600), shard 2 `slow` then `fast`.
    expect(getExcluded(testRun)).toEqual(["x.spec.ts › checkout"]);
  });

  it("balances a project that only projects left out of the run depend on", async () => {
    const { balanced, testRun } = balance({
      // `checkout` depends on `main`, but isn't in the run.
      configProjects: [
        { name: "main", dependencies: [] },
        { name: "checkout", dependencies: ["main"] },
      ],
      projects: [
        createProject("main", {
          "a.spec.ts": { specs: ["one"] },
          "b.spec.ts": { specs: ["one"] },
        }),
      ],
      shard: { index: 2, total: 2 },
      durations: async () => ({
        [fileKey("a.spec.ts")]: 1000,
        [fileKey("b.spec.ts")]: 600,
      }),
    });
    await expect(balanced).resolves.toBe(true);
    expect(getExcluded(testRun)).toEqual(["a.spec.ts"]);
  });

  it("leaves sharding to Playwright when Argos can't send durations for the config", async () => {
    const { balanced, testRun } = balance({
      projects: createFiles(),
      shard: { index: 1, total: 2 },
      durations: async () => {
        throw new TestDurationsUnavailableError(
          "Missing Argos parallel nonce.",
        );
      },
    });
    await expect(balanced).resolves.toBe(false);
    expect(testRun.skipSharding).not.toHaveBeenCalled();
    expect(testRun.exclude).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "Argos could not balance the shards, Playwright shards the tests itself: Missing Argos parallel nonce.",
      ),
    );
  });

  it("fails the shard when Argos fails on it, as it may on it alone", async () => {
    const { balanced, testRun } = balance({
      projects: createFiles(),
      shard: { index: 1, total: 2 },
      durations: async () => {
        throw new Error("Internal Server Error (500)");
      },
    });
    await expect(balanced).rejects.toThrow(
      "Argos could not send the test durations",
    );
    expect(testRun.skipSharding).not.toHaveBeenCalled();
    expect(testRun.exclude).not.toHaveBeenCalled();
  });

  it("leaves sharding to the reporter that already shards", async () => {
    const testRun = createTestRun();
    vi.mocked(testRun.skipSharding).mockImplementation(() => {
      throw new Error(
        "Multiple reporters called 'skipSharding'. Only one reporter may handle sharding.",
      );
    });
    const { balanced } = balance({
      projects: createFiles(),
      shard: { index: 1, total: 2 },
      durations: async () => ({ [fileKey("a.spec.ts")]: 1000 }),
      testRun,
    });
    await expect(balanced).resolves.toBe(false);
    expect(testRun.exclude).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("Multiple reporters called 'skipSharding'."),
    );
  });

  it("runs nothing in a shard left without tests, as Playwright does", async () => {
    const { balanced, testRun } = balance({
      projects: createFiles(),
      shard: { index: 5, total: 5 },
      durations: async () => ({ [fileKey("a.spec.ts")]: 1000 }),
    });
    await expect(balanced).resolves.toBe(true);
    expect(getExcluded(testRun)).toHaveLength(4);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "Argos gave shard 5/5 no tests: there are 4 groups of tests that can run apart. Use fewer shards.",
      ),
    );
  });
});
