import type {
  FullConfig,
  FullResult,
  Suite,
  TestCase,
  TestResult,
  TestStep,
} from "@playwright/test/reporter";
import {
  createTestReport,
  getTestReportError,
  getTestReportFilePath,
  type ArgosFileTiming,
  type CtrfReport,
  type CtrfStatus,
  type CtrfTest,
  type TestCaseIdentity,
} from "@argos-ci/core";

function getStatus(status: TestResult["status"]): CtrfStatus {
  switch (status) {
    case "passed":
      return "passed";
    case "failed":
    case "timedOut":
      return "failed";
    case "skipped":
      return "skipped";
    case "interrupted":
      return "other";
  }
}

function getExpectedStatus(test: TestCase): "passed" | "failed" | "skipped" {
  switch (test.expectedStatus) {
    case "failed":
    case "skipped":
      return test.expectedStatus;
    default:
      return "passed";
  }
}

/**
 * The time spent in `beforeAll` and `afterAll` hooks. Playwright doesn't count
 * them in the duration of a test, only as steps of the test that ran them,
 * titled after their kind unless the hook has a title of its own.
 */
function getSuiteHooksDuration(steps: TestStep[]): number {
  return steps.reduce((total, step) => {
    if (
      step.category === "hook" &&
      (step.title === "beforeAll hook" || step.title === "afterAll hook")
    ) {
      return total + step.duration;
    }
    return total + getSuiteHooksDuration(step.steps);
  }, 0);
}

/**
 * The describe titles of a suite or test, then a test's own title: empty for
 * a file.
 */
export function getTitlePath(node: Suite | TestCase): string[] {
  // The root, the project and the file come first.
  return node.titlePath().slice(3);
}

/**
 * Where a test is and what it is called, which Argos names it by across runs.
 */
export function getTestIdentity(
  test: TestCase,
  root: string,
): TestCaseIdentity {
  return {
    variant: test.parent.project()?.name || null,
    filePath: getTestReportFilePath(test.location.file, root),
    titlePath: getTitlePath(test),
  };
}

function getTest(test: TestCase, identity: TestCaseIdentity): CtrfTest | null {
  const { results } = test;
  const last = results.at(-1);
  if (!last) {
    return null;
  }
  const earlier = results.slice(0, -1);
  const suite = identity.titlePath.slice(0, -1);
  const start = last.startTime.getTime();
  return {
    name: test.title,
    status: getStatus(last.status),
    duration: last.duration,
    start,
    stop: start + last.duration,
    ...(suite.length > 0 ? { suite } : {}),
    filePath: identity.filePath,
    line: test.location.line,
    testId: test.id,
    ...(test.tags.length > 0 ? { tags: test.tags } : {}),
    ...getTestReportError(last.error),
    ...(earlier.length > 0
      ? {
          retries: earlier.length,
          retryAttempts: earlier.map((result, index) => ({
            attempt: index + 1,
            status: getStatus(result.status),
            duration: result.duration,
            start: result.startTime.getTime(),
            ...getTestReportError(result.error),
          })),
        }
      : {}),
    flaky: test.outcome() === "flaky",
    extra: {
      argos: {
        variant: identity.variant,
        repeatIndex: test.repeatEachIndex,
        expectedStatus: getExpectedStatus(test),
        workerIndex: last.workerIndex,
      },
    },
  };
}

/**
 * The CTRF report of a Playwright run: the tests that ran, the time each file
 * took, hooks included, and how the shard was planned.
 */
export function createPlaywrightTestReport(input: {
  config: FullConfig;
  suite: Suite;
  result: FullResult;
  /** The repository root, what file paths are relative to. */
  root: string;
  /** Whether the shard ran the tests Argos durations gave it. */
  balanced: boolean;
}): CtrfReport {
  const tests: CtrfTest[] = [];
  const files = new Map<string, ArgosFileTiming & { setupDuration: number }>();
  const plannedTests = input.suite.allTests();
  for (const test of plannedTests) {
    const identity = getTestIdentity(test, input.root);
    const { filePath, variant } = identity;
    // A test without results never ran: stopped by `maxFailures`, or
    // interrupted.
    const ctrfTest = getTest(test, identity);
    if (!ctrfTest) {
      continue;
    }
    tests.push(ctrfTest);
    const key = JSON.stringify([variant, filePath]);
    const file = files.get(key) ?? {
      filePath,
      variant,
      duration: 0,
      setupDuration: 0,
    };
    for (const result of test.results) {
      file.duration += result.duration;
      file.setupDuration += getSuiteHooksDuration(result.steps);
    }
    files.set(key, file);
  }
  const start = input.result.startTime.getTime();
  return createTestReport({
    tool: { name: "playwright", version: input.config.version },
    generatedBy: "@argos-ci/playwright",
    tests,
    files: Array.from(files.values()),
    plan: { balanced: input.balanced, plannedTests: plannedTests.length },
    start,
    stop: start + input.result.duration,
  });
}
