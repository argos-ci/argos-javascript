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

function getTest(
  test: TestCase,
  file: { filePath: string; variant: string | null },
): CtrfTest | null {
  const { results } = test;
  const last = results.at(-1);
  if (!last) {
    return null;
  }
  const earlier = results.slice(0, -1);
  // The root, the project and the file come before the describe titles.
  const suite = test.titlePath().slice(3, -1);
  const start = last.startTime.getTime();
  return {
    name: test.title,
    status: getStatus(last.status),
    duration: last.duration,
    start,
    stop: start + last.duration,
    ...(suite.length > 0 ? { suite } : {}),
    filePath: file.filePath,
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
        variant: file.variant,
        repeatIndex: test.repeatEachIndex,
        expectedStatus: getExpectedStatus(test),
        workerIndex: last.workerIndex,
      },
    },
  };
}

/**
 * The CTRF report of a Playwright run: the tests that ran, and the time each
 * file took, hooks included.
 */
export function createPlaywrightTestReport(input: {
  config: FullConfig;
  suite: Suite;
  result: FullResult;
  /** The repository root, what file paths are relative to. */
  root: string;
}): CtrfReport {
  const tests: CtrfTest[] = [];
  const files = new Map<string, ArgosFileTiming & { setupDuration: number }>();
  for (const test of input.suite.allTests()) {
    const filePath = getTestReportFilePath(test.location.file, input.root);
    const variant = test.parent.project()?.name || null;
    // A test without results never ran: stopped by `maxFailures`, or
    // interrupted.
    const ctrfTest = getTest(test, { filePath, variant });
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
    start,
    stop: start + input.result.duration,
  });
}
