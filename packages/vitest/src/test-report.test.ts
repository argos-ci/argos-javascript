import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { TestCase, TestModule } from "vitest/node";
import { createVitestTestReport } from "./test-report";

type Attempt = ReturnType<TestCase["attempts"]>[number];

function attempt(
  state: Attempt["state"],
  duration: number,
  indexes: { retryIndex?: number; repeatIndex?: number } = {},
): Attempt {
  return {
    state,
    duration,
    startTime: 1_000,
    retryIndex: indexes.retryIndex ?? 0,
    repeatIndex: indexes.repeatIndex ?? 0,
    errors:
      state === "failed" ? [{ message: "expected 1 to be 2" }] : undefined,
  } as Attempt;
}

function testCase(input: {
  name: string;
  state: "passed" | "failed" | "skipped" | "pending";
  repeats?: number;
  attempts?: Attempt[];
  diagnostic?: Partial<ReturnType<TestCase["diagnostic"]>>;
}): TestCase {
  const module = { type: "module" };
  return {
    id: `id-${input.name}`,
    name: input.name,
    parent: {
      type: "suite",
      name: "math",
      parent: { type: "suite", name: "numbers", parent: module },
    },
    options: { repeats: input.repeats },
    result: () => ({ state: input.state, errors: undefined }),
    attempts: () => input.attempts ?? [],
    diagnostic: () =>
      input.diagnostic
        ? {
            duration: 0,
            startTime: 1_000,
            retryCount: 0,
            flaky: false,
            ...input.diagnostic,
          }
        : undefined,
  } as unknown as TestCase;
}

function testModule(tests: TestCase[]): TestModule {
  return {
    moduleId: join(__dirname, "math.test.ts"),
    project: { name: "" },
    diagnostic: () => ({
      environmentSetupDuration: 30,
      prepareDuration: 10,
      collectDuration: 50,
      setupDuration: 5,
      duration: 200,
    }),
    children: { allTests: () => tests },
  } as unknown as TestModule;
}

function createReport(tests: TestCase[], balanced = false) {
  return createVitestTestReport({
    modules: [testModule(tests)],
    version: "5.1.2",
    start: 1_000,
    stop: 5_000,
    root: __dirname,
    balanced,
  });
}

describe("createVitestTestReport", () => {
  it("reports each attempt of a test", () => {
    const report = createReport([
      testCase({
        name: "divides",
        state: "passed",
        attempts: [
          attempt("passed", 12, { retryIndex: 1 }),
          attempt("failed", 30, { retryIndex: 0 }),
        ],
      }),
    ]);
    expect(report.results.tests).toEqual([
      expect.objectContaining({
        name: "divides",
        suite: ["numbers", "math"],
        filePath: "math.test.ts",
        status: "passed",
        duration: 12,
        retries: 1,
        retryAttempts: [
          expect.objectContaining({
            attempt: 1,
            status: "failed",
            duration: 30,
            message: "expected 1 to be 2",
          }),
        ],
        flaky: true,
        extra: { argos: { variant: null, repeatIndex: 0 } },
      }),
    ]);
  });

  it("reports each repeat of a test", () => {
    const report = createReport([
      testCase({
        name: "adds",
        state: "passed",
        attempts: [
          attempt("passed", 5, { repeatIndex: 0 }),
          attempt("passed", 6, { repeatIndex: 1 }),
        ],
      }),
    ]);
    expect(
      report.results.tests.map((test) => ({
        duration: test.duration,
        repeatIndex: test.extra?.argos?.repeatIndex,
      })),
    ).toEqual([
      { duration: 5, repeatIndex: 0 },
      { duration: 6, repeatIndex: 1 },
    ]);
  });

  it("times a test as a whole before Vitest 5.1", () => {
    const report = createReport([
      testCase({
        name: "subtracts",
        state: "passed",
        diagnostic: { duration: 40, retryCount: 1, flaky: true },
      }),
    ]);
    expect(report.results.tests).toEqual([
      expect.objectContaining({
        status: "passed",
        duration: 40,
        retries: 1,
        retryAttempts: [{ attempt: 1, status: "failed" }],
        flaky: true,
      }),
    ]);
  });

  it("keeps skipped tests and leaves out unfinished ones, but counts them as planned", () => {
    const report = createReport(
      [
        testCase({ name: "skipped", state: "skipped", repeats: 2 }),
        // It would have listed an execution per repeat.
        testCase({ name: "pending", state: "pending", repeats: 2 }),
      ],
      true,
    );
    expect(report.results.tests).toEqual([
      expect.objectContaining({ name: "skipped", status: "skipped" }),
    ]);
    expect(report.results.extra?.argos).toMatchObject({
      balanced: true,
      plannedTests: 4,
    });
  });

  it("times each file with its setup", () => {
    const report = createReport([]);
    expect(report.results.extra).toEqual({
      argos: {
        balanced: false,
        plannedTests: 0,
        files: [
          {
            filePath: "math.test.ts",
            variant: null,
            duration: 200,
            setupDuration: 95,
          },
        ],
      },
    });
  });
});
