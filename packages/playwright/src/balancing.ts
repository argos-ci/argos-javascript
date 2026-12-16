import type {
  FullConfig,
  Suite,
  TestCase,
  TestRun,
} from "@playwright/test/reporter";
import {
  getTestCaseKey,
  getTestFileKey,
  planReporterShard,
  warnNotBalanced,
  type ShardUnit,
  type TestDurationKind,
  type TestRunShard,
} from "@argos-ci/core";
import type { ArgosReporterOptions } from "./reporter";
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
 * The setup and teardown projects of the run, which Playwright runs in full on
 * every shard: those the run's projects depend on, directly or not. Found from
 * the projects in the run, as Playwright does: a project the config makes a
 * dependency of one left out of the run (by `--project`, or having no tests)
 * is sharded like the others.
 */
function getDependencyProjects(config: FullConfig, suite: Suite): Set<string> {
  const projects = new Map(
    config.projects.map((project) => [project.name, project]),
  );
  const dependencies = new Set<string>();
  const visit = (name: string) => {
    const project = projects.get(name);
    if (!project) {
      return;
    }
    for (const dependency of [
      ...project.dependencies,
      ...(project.teardown ? [project.teardown] : []),
    ]) {
      if (!dependencies.has(dependency)) {
        dependencies.add(dependency);
        visit(dependency);
      }
    }
  };
  for (const project of suite.suites) {
    visit(project.title);
  }
  return dependencies;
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
        ? [getTestFileKey({ variant, filePath })]
        : identities.map(getTestCaseKey),
  };
}

/**
 * Start the files of the longest groups first. Workers take files in the order
 * of the suite, by name: a long one that comes last runs on a single worker
 * while the others have nothing left to do.
 *
 * Playwright has no method for it yet, but `entries()` returns the array it
 * reads (https://github.com/microsoft/playwright/issues/44477). If a release
 * returns a copy, the shard runs the same tests in Playwright's order.
 */
function startLongestFirst(
  projects: Suite[],
  /** The targets of the shard's groups, longest first. */
  targets: Group["target"][],
) {
  const ranks = new Map<Group["target"], number>();
  targets.forEach((target, index) => {
    let current: Group["target"] | undefined = target;
    while (current && !ranks.has(current)) {
      ranks.set(current, index);
      current = current.parent;
    }
  });
  const getRank = (entry: Group["target"]) =>
    ranks.get(entry) ?? targets.length;
  for (const project of projects) {
    project.entries().sort((a, b) => getRank(a) - getRank(b));
  }
}

/**
 * Leave this shard the tests Argos durations give it: each group of tests,
 * longest first, goes to the shard with the least work, and the others' are
 * excluded. The shard starts its longest files first. Setup and teardown
 * projects run in every shard, as Playwright runs them.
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
  /** Where the test reports go, which the durations come from. */
  options: Pick<
    ArgosReporterOptions,
    "testReport" | "apiBaseUrl" | "token" | "project"
  >;
}): Promise<boolean> {
  const { config, suite, testRun, shard } = input;
  const dependencies = getDependencyProjects(config, suite);
  const projects = suite.suites.filter(
    (project) => !dependencies.has(project.title),
  );
  const groups = projects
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

  const kept = await planReporterShard({
    runner: "Playwright",
    framework: "playwright",
    options: input.options,
    shard,
    kind,
    getUnits: (root) => groups.map((group) => getUnit(group, kind, root)),
  });
  if (!kept) {
    return false;
  }
  try {
    testRun.skipSharding();
  } catch (error) {
    // Another reporter shards the tests: it does on every shard.
    warnNotBalanced(
      "Playwright",
      error instanceof Error ? error.message : String(error),
    );
    return false;
  }
  // Excluding only part of the others' tests would leave this shard running
  // them: an error here fails the run.
  const keptTargets = new Set(kept.map((unit) => unit.target));
  for (const { target } of groups) {
    if (!keptTargets.has(target)) {
      testRun.exclude(target);
    }
  }
  startLongestFirst(
    projects,
    kept.map((unit) => unit.target),
  );
  return true;
}
