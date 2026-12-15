import type {
  FullConfig,
  Suite,
  TestCase,
  TestRun,
} from "@playwright/test/reporter";
import {
  getTestCaseKey,
  planShard,
  warnNotBalanced,
  type GetTestDurationsParameters,
  type ShardUnit,
  type TestDurationKind,
  type TestDurations,
  type TestRunShard,
} from "@argos-ci/core";
import { getTestIdentity, getTitlePath } from "./test-report";

/**
 * The first Playwright whose `TestRun` says which tests have to run in one
 * worker (`mode`), besides letting a reporter shard (`skipSharding`,
 * `exclude`).
 */
const MIN_PLAYWRIGHT_VERSION = "1.65";

/** Tests that have to run in one worker, so in one shard. */
interface Group {
  target: Suite | TestCase;
  tests: TestCase[];
}

/** A group, named and with the keys of the durations it takes. */
type Unit = ShardUnit & { target: Suite | TestCase };

/**
 * Print that balancing needs a newer Playwright.
 */
export function warnBalancingUnsupported() {
  warnNotBalanced(
    "Playwright",
    `it needs Playwright ${MIN_PLAYWRIGHT_VERSION} or later.`,
  );
}

/** The run's shard, when it has several to balance. */
export function getShard(config: FullConfig): TestRunShard | null {
  const { shard } = config;
  return shard && shard.total > 1
    ? { index: shard.current, total: shard.total }
    : null;
}

/**
 * Split a suite's tests into groups that can run in different shards: single
 * tests, except where a suite runs its tests in order in one worker.
 */
function getGroups(suite: Suite, testRun: TestRun): Group[] {
  return [
    ...suite.suites.flatMap((child) =>
      testRun.mode(child) === "parallel"
        ? getGroups(child, testRun)
        : [{ target: child, tests: child.allTests() }],
    ),
    ...suite.tests.map((test) => ({ target: test, tests: [test] })),
  ];
}

/**
 * Name a group the same way on every shard, and list the keys of its
 * durations: its file's, or its tests'.
 */
function getUnit(group: Group, kind: TestDurationKind, root: string): Unit {
  // A file's duration is keyed by the file, which its first test names.
  const tests = kind === "file" ? group.tests.slice(0, 1) : group.tests;
  const identities = tests.map((test) => getTestIdentity(test, root));
  const { variant, filePath } = identities[0]!;
  const titlePath = getTitlePath(group.target);
  return {
    target: group.target,
    id: JSON.stringify([
      variant,
      filePath,
      titlePath,
      group.tests[0]!.repeatEachIndex,
    ]),
    keys:
      kind === "file"
        ? [getTestCaseKey({ variant, filePath, titlePath: [] })]
        : identities.map(getTestCaseKey),
  };
}

/**
 * Leave this shard the tests Argos durations give it: each group of tests,
 * longest first, goes to the shard with the least work, and the others' are
 * excluded. Setup and teardown projects run in every shard, as Playwright
 * runs them.
 *
 * Resolves whether the shard is balanced. When it can't be, it warns once and
 * leaves the run to Playwright's own sharding.
 */
export async function balanceShard(input: {
  config: FullConfig;
  suite: Suite;
  /** From Playwright 1.65, which has `mode`. */
  testRun: TestRun;
  shard: TestRunShard;
  /** The repository root, what file paths are relative to. */
  root: string;
  getDurations: (
    request: Pick<GetTestDurationsParameters, "kind" | "shard">,
  ) => Promise<TestDurations | null>;
}): Promise<boolean> {
  const { config, suite, testRun, shard } = input;
  const readonlyProjects = new Set(
    config.projects.flatMap((project) => [
      ...project.dependencies,
      ...(project.teardown ? [project.teardown] : []),
    ]),
  );
  const groups = suite.suites
    .filter((project) => !readonlyProjects.has(project.title))
    .flatMap((project) => getGroups(project, testRun))
    .filter((group) => group.tests.length > 0);
  if (groups.length === 0) {
    return false;
  }
  // A file's own duration counts its hooks; tests are only needed when the
  // tests of a file can go to different shards.
  const kind: TestDurationKind = groups.every(
    (group) => group.target.type === "file",
  )
    ? "file"
    : "test";

  const kept = await planShard({
    runner: "Playwright",
    shard,
    getDurations: () => input.getDurations({ kind, shard }),
    getUnits: () => groups.map((group) => getUnit(group, kind, input.root)),
  });
  if (!kept) {
    return false;
  }
  const keptTargets = new Set(kept.map((unit) => unit.target));
  testRun.skipSharding();
  for (const { target } of groups) {
    if (!keptTargets.has(target)) {
      testRun.exclude(target);
    }
  }
  return true;
}
