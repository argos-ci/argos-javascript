import type { TestCase, TestModule } from "vitest/node";
import {
  createTestReport,
  getTestReportError,
  getTestReportFilePath,
  type ArgosFileTiming,
  type CtrfReport,
  type CtrfTest,
  type TestFileIdentity,
} from "@argos-ci/core";

/**
 * The file of a test module, or of a specification to run, as Argos names it:
 * its path and its Vitest project.
 */
export function getFileIdentity(
  module: { moduleId: string; project: { name: string } },
  root: string,
): TestFileIdentity {
  return {
    filePath: getTestReportFilePath(module.moduleId, root),
    variant: module.project.name || null,
  };
}

/** The titles of the suites around a test, outermost first. */
function getSuiteTitles(test: TestCase): string[] {
  const titles: string[] = [];
  let parent = test.parent;
  while (parent.type === "suite") {
    titles.unshift(parent.name);
    parent = parent.parent;
  }
  return titles;
}

/**
 * The executions of a test: one per repeat (`repeats`), each with its
 * retries. Vitest 5.1 times each attempt; before, only the whole test is
 * timed, so its attempts carry no duration.
 */
function getTests(test: TestCase, file: TestFileIdentity): CtrfTest[] {
  const result = test.result();
  // Still pending at the end of the run: it never finished.
  if (result.state === "pending") {
    return [];
  }
  const suite = getSuiteTitles(test);
  const base = {
    name: test.name,
    ...(suite.length > 0 ? { suite } : {}),
    filePath: file.filePath,
    ...(test.location ? { line: test.location.line } : {}),
    testId: test.id,
  };
  if (result.state === "skipped") {
    return [
      {
        ...base,
        status: "skipped",
        duration: 0,
        extra: { argos: { variant: file.variant } },
      },
    ];
  }

  const attempts = typeof test.attempts === "function" ? test.attempts() : [];
  if (attempts.length === 0) {
    const diagnostic = test.diagnostic();
    const retries = diagnostic?.retryCount ?? 0;
    return [
      {
        ...base,
        status: result.state,
        duration: diagnostic?.duration ?? 0,
        ...(diagnostic ? { start: diagnostic.startTime } : {}),
        ...getTestReportError(result.errors?.[0]),
        ...(retries > 0
          ? {
              retries,
              retryAttempts: Array.from({ length: retries }, (_, index) => ({
                attempt: index + 1,
                status: "failed" as const,
              })),
            }
          : {}),
        flaky: diagnostic?.flaky ?? false,
        extra: { argos: { variant: file.variant } },
      },
    ];
  }

  const byRepeat = new Map<number, (typeof attempts)[number][]>();
  for (const attempt of attempts) {
    byRepeat.set(attempt.repeatIndex, [
      ...(byRepeat.get(attempt.repeatIndex) ?? []),
      attempt,
    ]);
  }
  return Array.from(byRepeat, ([repeatIndex, repeatAttempts]) => {
    const sorted = [...repeatAttempts].sort(
      (a, b) => a.retryIndex - b.retryIndex,
    );
    const last = sorted.at(-1);
    if (!last) {
      throw new Error("Invariant: a repeat has at least one attempt");
    }
    const earlier = sorted.slice(0, -1);
    return {
      ...base,
      status: last.state,
      duration: last.duration,
      start: last.startTime,
      stop: last.startTime + last.duration,
      ...getTestReportError(last.errors?.[0]),
      ...(earlier.length > 0
        ? {
            retries: earlier.length,
            retryAttempts: earlier.map((attempt, index) => ({
              attempt: index + 1,
              status: attempt.state,
              duration: attempt.duration,
              start: attempt.startTime,
              ...getTestReportError(attempt.errors?.[0]),
            })),
          }
        : {}),
      flaky: last.state === "passed" && earlier.length > 0,
      extra: { argos: { variant: file.variant, repeatIndex } },
    };
  });
}

/**
 * The executions a test that never finished would have listed, as
 * {@link getTests} lists them: one per repeat where Vitest times each attempt,
 * one before.
 */
function getUnfinishedExecutions(test: TestCase): number {
  return typeof test.attempts === "function"
    ? (test.options.repeats ?? 0) + 1
    : 1;
}

/**
 * The CTRF report of a Vitest run: its tests, the time each file took,
 * environment, setup and imports included, and how the shard was planned.
 */
export function createVitestTestReport(input: {
  modules: ReadonlyArray<TestModule>;
  version: string;
  start: number;
  stop: number;
  /** The repository root, what file paths are relative to. */
  root: string;
  /** Whether the shard ran the files Argos durations gave it. */
  balanced: boolean;
}): CtrfReport {
  const tests: CtrfTest[] = [];
  const files: ArgosFileTiming[] = [];
  // The executions of the tests that never finished, which the report leaves
  // out: counted as it would list them.
  let unfinished = 0;
  for (const module of input.modules) {
    const file = getFileIdentity(module, input.root);
    const diagnostic = module.diagnostic();
    files.push({
      ...file,
      duration: diagnostic.duration,
      setupDuration:
        diagnostic.environmentSetupDuration +
        diagnostic.prepareDuration +
        diagnostic.collectDuration +
        diagnostic.setupDuration,
    });
    for (const test of module.children.allTests()) {
      const executions = getTests(test, file);
      tests.push(...executions);
      if (executions.length === 0) {
        unfinished += getUnfinishedExecutions(test);
      }
    }
  }
  return createTestReport({
    tool: { name: "vitest", version: input.version },
    generatedBy: "@argos-ci/vitest",
    tests,
    files,
    plan: {
      balanced: input.balanced,
      plannedTests: tests.length + unfinished,
    },
    start: input.start,
    stop: input.stop,
  });
}
