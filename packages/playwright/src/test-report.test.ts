import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type {
  FullConfig,
  FullResult,
  Suite,
  TestCase,
  TestResult,
  TestStep,
} from "@playwright/test/reporter";
import { createPlaywrightTestReport } from "./test-report";

const file = join(__dirname, "login.spec.ts");

function step(title: string, duration: number, steps: TestStep[] = []) {
  return { title, category: "hook", duration, steps } as unknown as TestStep;
}

function result(
  status: TestResult["status"],
  duration: number,
  steps: TestStep[] = [],
): TestResult {
  return {
    status,
    duration,
    startTime: new Date("2026-12-14T10:00:00.000Z"),
    workerIndex: 0,
    steps,
    error:
      status === "failed"
        ? { message: "\u001b[31mExpected\u001b[39m visible" }
        : undefined,
  } as unknown as TestResult;
}

function testCase(input: {
  title: string;
  results: TestResult[];
  outcome?: ReturnType<TestCase["outcome"]>;
  expectedStatus?: TestCase["expectedStatus"];
}): TestCase {
  return {
    id: `id-${input.title}`,
    title: input.title,
    titlePath: () => ["", "chromium", "login.spec.ts", "Login", input.title],
    location: { file, line: 4, column: 3 },
    tags: [],
    results: input.results,
    repeatEachIndex: 0,
    expectedStatus: input.expectedStatus ?? "passed",
    outcome: () => input.outcome ?? "expected",
    parent: { project: () => ({ name: "chromium" }) },
  } as unknown as TestCase;
}

function createReport(tests: TestCase[], balanced = false) {
  return createPlaywrightTestReport({
    config: { version: "1.65.1" } as FullConfig,
    suite: { allTests: () => tests } as unknown as Suite,
    result: {
      status: "passed",
      startTime: new Date("2026-12-14T10:00:00.000Z"),
      duration: 60_000,
    } as FullResult,
    root: __dirname,
    balanced,
  });
}

describe("createPlaywrightTestReport", () => {
  it("reports each attempt of a test", () => {
    const report = createReport([
      testCase({
        title: "logs in",
        results: [result("failed", 3000), result("passed", 1200)],
        outcome: "flaky",
      }),
    ]);
    expect(report.results.tests).toEqual([
      expect.objectContaining({
        name: "logs in",
        suite: ["Login"],
        filePath: "login.spec.ts",
        status: "passed",
        duration: 1200,
        retries: 1,
        retryAttempts: [
          expect.objectContaining({
            attempt: 1,
            status: "failed",
            duration: 3000,
            message: "Expected visible",
          }),
        ],
        flaky: true,
        extra: {
          argos: {
            variant: "chromium",
            repeatIndex: 0,
            expectedStatus: "passed",
            workerIndex: 0,
          },
        },
      }),
    ]);
  });

  it("maps statuses and expected failures", () => {
    const report = createReport([
      testCase({ title: "times out", results: [result("timedOut", 30000)] }),
      testCase({ title: "is stopped", results: [result("interrupted", 10)] }),
      testCase({
        title: "fails on purpose",
        results: [result("failed", 50)],
        expectedStatus: "failed",
      }),
    ]);
    expect(
      report.results.tests.map((test) => ({
        status: test.status,
        expectedStatus: test.extra?.argos?.expectedStatus,
      })),
    ).toEqual([
      { status: "failed", expectedStatus: "passed" },
      { status: "other", expectedStatus: "passed" },
      { status: "failed", expectedStatus: "failed" },
    ]);
  });

  it("leaves out a test that never ran, but counts it as planned", () => {
    const report = createReport(
      [
        testCase({ title: "ran", results: [result("passed", 10)] }),
        testCase({ title: "never", results: [] }),
      ],
      true,
    );
    expect(report.results.tests.map((test) => test.name)).toEqual(["ran"]);
    expect(report.results.extra?.argos).toMatchObject({
      balanced: true,
      plannedTests: 2,
    });
  });

  it("times a file with its beforeAll and afterAll hooks", () => {
    const report = createReport([
      testCase({
        title: "a",
        results: [
          result("passed", 100, [
            step("Before Hooks", 520, [
              step("beforeAll hook", 500),
              step("beforeEach hook", 20),
            ]),
          ]),
        ],
      }),
      testCase({
        title: "b",
        results: [
          result("passed", 200, [
            step("After Hooks", 80, [step("afterAll hook", 80)]),
          ]),
        ],
      }),
    ]);
    expect(report.results.extra).toEqual({
      argos: {
        balanced: false,
        plannedTests: 2,
        files: [
          {
            filePath: "login.spec.ts",
            variant: "chromium",
            duration: 300,
            setupDuration: 580,
          },
        ],
      },
    });
  });
});
