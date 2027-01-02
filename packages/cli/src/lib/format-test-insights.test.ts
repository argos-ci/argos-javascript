import type { ArgosAPISchema } from "@argos-ci/api-client";
import { describe, expect, it } from "vitest";

import {
  formatDuration,
  formatTable,
  formatTestCase,
  formatTestCaseRanking,
  formatTestCaseRuns,
  formatTestCaseVariants,
  formatTestInsights,
  formatTestRuns,
} from "./format";

type TestSuiteInsights =
  ArgosAPISchema.components["schemas"]["TestSuiteInsights"];
type TestRun = ArgosAPISchema.components["schemas"]["TestRun"];
type RankedTestCase = ArgosAPISchema.components["schemas"]["RankedTestCase"];
type TestCaseDetails = ArgosAPISchema.components["schemas"]["TestCaseDetails"];
type TestCaseRun = ArgosAPISchema.components["schemas"]["TestCaseRun"];

describe("formatDuration", () => {
  it("writes durations the way the app does", () => {
    expect(formatDuration(0)).toBe("0s");
    expect(formatDuration(850)).toBe("850ms");
    expect(formatDuration(3000)).toBe("3s");
    expect(formatDuration(3240)).toBe("3.2s");
    expect(formatDuration(42_400)).toBe("42s");
    expect(formatDuration(92_000)).toBe("1m 32s");
    expect(formatDuration(120_000)).toBe("2m");
    expect(formatDuration(119_600)).toBe("2m");
    expect(formatDuration(7_500_000)).toBe("2h 5m");
    expect(formatDuration(7_190_000)).toBe("2h");
  });

  it("keeps the sign of a negative duration, and reads null as -", () => {
    expect(formatDuration(-2000)).toBe("-2s");
    expect(formatDuration(-0.4)).toBe("0s");
    expect(formatDuration(null)).toBe("-");
  });
});

describe("formatTable", () => {
  it("aligns columns, right-aligns numbers and leaves the last column unpadded", () => {
    expect(
      formatTable(
        [
          { header: "Name" },
          { header: "Runs", align: "right" },
          { header: "Test" },
        ],
        [
          ["a", "5", "short"],
          ["longer", "1,234", "a much longer name"],
        ],
      ),
    ).toBe(
      [
        "Name     Runs  Test",
        "a           5  short",
        "longer  1,234  a much longer name",
      ].join("\n"),
    );
  });
});

const balancedSuite: TestSuiteInsights = {
  name: "e2e",
  framework: "playwright",
  runCount: 93,
  testCount: 18_909,
  flakyTestCount: 8,
  medianDurationMs: 252_000,
  balanced: true,
  balancedSince: "2026-12-02T21:43:29.452Z",
  balancedRuns: {
    count: 67,
    durationMs: 252_000,
    durationWithoutBalancingMs: 344_000,
    shards: [],
  },
  unbalancedRuns: null,
  runsBeforeBalancing: { count: 26, durationMs: 340_000 },
  savedThisMonthMs: 11_520_000,
  potentialSavingMs: 0,
  potentialSavingRunCount: 0,
  days: [],
};

const unbalancedSuite: TestSuiteInsights = {
  name: "unit",
  framework: "vitest",
  runCount: 120,
  testCount: 0,
  flakyTestCount: 0,
  medianDurationMs: 62_000,
  balanced: false,
  balancedSince: null,
  balancedRuns: null,
  unbalancedRuns: null,
  runsBeforeBalancing: null,
  savedThisMonthMs: 0,
  potentialSavingMs: 3_000_000,
  potentialSavingRunCount: 120,
  days: [],
};

describe("formatTestInsights", () => {
  const context = { project: "acme/web", timeZone: "Europe/Paris" };

  it("shows each suite's figures and what balancing saves or would save", () => {
    expect(
      formatTestInsights({ suites: [balancedSuite, unbalancedSuite] }, context),
    ).toBe(
      [
        "Test insights for acme/web",
        "Last 30 days, today included. Days and months start in Europe/Paris.",
        "",
        "Suite  Runner      Runs  Median run  Saved per run  Saved this month  Flaky rate",
        "e2e    playwright    93      4m 12s         1m 32s            3h 12m      0.042%",
        "unit   vitest       120       1m 2s              -                 -           -",
        "",
        "e2e balances its shards since 2026-12-02: the median of 67 balanced runs is 4m 12s, against 5m 44s without balancing (estimate). Before, the median of 26 runs was 5m 40s.",
        "unit doesn't balance its shards: balancing would save about 25s a run, up to 50m across 120 runs. Add `balancing: true` to the Argos reporter and keep running shards with --shard.",
      ].join("\n"),
    );
  });

  it("reads a saving under a second as no change, as the app does", () => {
    const output = formatTestInsights(
      {
        suites: [
          {
            ...balancedSuite,
            balancedRuns: {
              count: 67,
              durationMs: 67_040,
              durationWithoutBalancingMs: 68_018,
              shards: [],
            },
          },
        ],
      },
      context,
    );
    expect(output).toContain("no change");
  });

  it("offers no saving for a suite that would barely gain, or that balances only some shards", () => {
    const output = formatTestInsights(
      {
        suites: [
          { ...unbalancedSuite, potentialSavingMs: 60_000 },
          {
            ...balancedSuite,
            name: "partial",
            balancedRuns: null,
          },
        ],
      },
      context,
    );
    expect(output).not.toContain("unit doesn't balance");
    expect(output).toContain(
      "partial balances only some of its shards: no estimate of what it saves until a run balances every shard.",
    );
  });

  it("says when no suite ran", () => {
    expect(formatTestInsights({ suites: [] }, context)).toContain(
      "No Playwright or Vitest runs in the last 30 days.",
    );
    expect(
      formatTestInsights({ suites: [] }, { ...context, suite: "e2e" }),
    ).toContain('No runs of the suite "e2e" in the last 30 days.');
  });
});

const run: TestRun = {
  id: "6031",
  createdAt: "2026-12-18T15:28:36.384Z",
  suite: "e2e",
  framework: "playwright",
  commit: "4854dfaabaeb4c849e200836cc8845891ec2266a",
  branch: "main",
  prNumber: null,
  ciProvider: "github-actions",
  runId: "50326623851",
  runAttempt: 1,
  shardCount: 4,
  durationMs: 69_324,
  fastestShardMs: 52_565,
  balancing: "on",
  balancingSavingMs: 6885,
  duplicateTestCount: 0,
  unrunTestCount: 0,
};

describe("formatTestRuns", () => {
  it("lists runs as a table, with what balancing saved or would save", () => {
    expect(
      formatTestRuns([
        run,
        {
          ...run,
          id: "6030",
          branch: "fix",
          balancing: "off",
          balancingSavingMs: 25_000,
        },
        {
          ...run,
          id: "6029",
          durationMs: null,
          fastestShardMs: null,
          balancing: null,
          balancingSavingMs: null,
        },
      ]),
    ).toBe(
      [
        "Test runs (3)",
        "",
        "Date (UTC)        Suite  Branch  Commit   Shards  Duration  Fastest shard  Balancing      Time saved",
        "2026-12-18 15:28  e2e    main    4854dfa       4     1m 9s            53s  on                   6.9s",
        "2026-12-18 15:28  e2e    fix     4854dfa       4     1m 9s            53s  off        would save 25s",
        "2026-12-18 15:28  e2e    main    4854dfa       4         -              -  -                       -",
      ].join("\n"),
    );
  });

  it("flags the tests a run left out or ran twice", () => {
    const output = formatTestRuns([
      run,
      { ...run, unrunTestCount: 3, duplicateTestCount: 2 },
    ]);
    expect(output).toContain("Tests");
    expect(output).toContain("3 left out, 2 ran twice");
  });

  it("says when there is no run", () => {
    expect(formatTestRuns([])).toBe("No test runs found.");
  });
});

const rankedTestCase: RankedTestCase = {
  id: "145",
  file: "tests/automation.spec.ts",
  titlePath: ["automation", "sends an email"],
  variant: "chromium",
  suites: ["e2e"],
  url: "https://app.argos-ci.com/acme/web/test-insights/145",
  runCount: 92,
  failedCount: 0,
  failureRate: 0,
  flakyCount: 2,
  flakyRate: 2 / 92,
  meanDurationMs: 3715,
  durationChange: 0.12,
  lastFailedOn: null,
  lastFlakyOn: "2026-12-17",
};

describe("formatTestCaseRanking", () => {
  it("lists flaky tests with their flaky runs, rate and last flaky day", () => {
    expect(
      formatTestCaseRanking(
        { totalCount: 1, testCases: [rankedTestCase] },
        "flaky",
      ),
    ).toBe(
      [
        "Flaky tests (1), last 30 days",
        "",
        "ID   Flaky runs  Flaky rate  Last flaky  Test",
        "145     2 of 92        2.2%  2026-12-17  tests/automation.spec.ts › automation › sends an email [chromium]",
      ].join("\n"),
    );
  });

  it("lists the slowest tests with their trend, and says when it shows only the first ones", () => {
    const output = formatTestCaseRanking(
      {
        totalCount: 206,
        testCases: [
          rankedTestCase,
          { ...rankedTestCase, id: "146", durationChange: -0.08 },
          { ...rankedTestCase, id: "147", durationChange: 0.01 },
          { ...rankedTestCase, id: "148", durationChange: null },
        ],
      },
      "slowest-tests",
    );
    expect(output).toContain("Slowest tests (206), last 30 days");
    expect(output).toContain("Showing the first 4 of 206.");
    expect(output).toContain("ID   Mean duration  Trend (7d)  Runs  Test");
    expect(output).toContain("145           3.7s  12% slower    92");
    expect(output).toContain("146           3.7s  8% faster     92");
    expect(output).toContain("147           3.7s  stable        92");
    expect(output).toContain("148           3.7s  -             92");
  });

  it("names a file by its path in the slowest files", () => {
    const output = formatTestCaseRanking(
      {
        totalCount: 1,
        testCases: [{ ...rankedTestCase, titlePath: [], variant: null }],
      },
      "slowest-files",
    );
    expect(output).toContain("File");
    expect(output.split("\n").at(-1)).toMatch(/ tests\/automation\.spec\.ts$/);
  });

  it("lists failing tests with their failed runs", () => {
    const output = formatTestCaseRanking(
      {
        totalCount: 1,
        testCases: [
          {
            ...rankedTestCase,
            failedCount: 2,
            failureRate: 2 / 92,
            lastFailedOn: "2026-12-16",
          },
        ],
      },
      "failing",
    );
    expect(output).toContain(
      "ID   Failed runs  Failure rate  Last failed  Test",
    );
    expect(output).toContain("145      2 of 92          2.2%  2026-12-16");
  });

  it("explains an empty ranking", () => {
    const empty = { totalCount: 0, testCases: [] };
    expect(formatTestCaseRanking(empty, "flaky")).toBe(
      "No flaky tests: no test passed on a retry in the last 30 days.",
    );
    expect(formatTestCaseRanking(empty, "failing")).toBe(
      "No failing tests: no test failed in the last 30 days.",
    );
  });

  it("strips escape sequences from test names", () => {
    const output = formatTestCaseRanking(
      {
        totalCount: 1,
        testCases: [{ ...rankedTestCase, titlePath: ["\u001B[2Kfake output"] }],
      },
      "flaky",
    );
    expect(output).not.toContain("\u001B");
    expect(output).toContain("tests/automation.spec.ts › fake output");
  });
});

describe("formatTestCaseVariants", () => {
  it("lists the variants", () => {
    expect(formatTestCaseVariants(["chromium", "firefox"])).toBe(
      ["Variants (2)", "", "chromium", "firefox"].join("\n"),
    );
    expect(formatTestCaseVariants([])).toContain("No variants");
  });
});

const day = {
  runCount: 0,
  passedCount: 0,
  failedCount: 0,
  flakyCount: 0,
  meanDurationMs: null,
};

const testCase: TestCaseDetails = {
  id: "853",
  file: "tests/project.spec.ts",
  titlePath: ["project settings", "transfers the project"],
  variant: "chromium",
  suites: ["e2e", "e2e-mobile"],
  url: "https://app.argos-ci.com/acme/web/test-insights/853",
  runCount: 86,
  passedCount: 83,
  failedCount: 2,
  failureRate: 2 / 86,
  flakyCount: 1,
  flakyRate: 1 / 86,
  meanDurationMs: 3800,
  days: [
    { ...day, date: "2026-12-15" },
    {
      date: "2026-12-16",
      runCount: 23,
      passedCount: 20,
      failedCount: 2,
      flakyCount: 1,
      meanDurationMs: 3800,
    },
    {
      date: "2026-12-17",
      runCount: 44,
      passedCount: 44,
      failedCount: 0,
      flakyCount: 0,
      meanDurationMs: 3700,
    },
  ],
};

describe("formatTestCase", () => {
  it("shows a test's figures over 90 days and its days with runs, newest first", () => {
    expect(formatTestCase(testCase)).toBe(
      [
        "Test 853",
        "File: tests/project.spec.ts",
        "Title: project settings › transfers the project",
        "Variant: chromium",
        "Suites: e2e, e2e-mobile",
        "",
        "Last 90 days",
        "Runs: 86",
        "Mean duration: 3.8s (runs that passed on their first attempt)",
        "Flaky rate: 1.2% (1 run passed on a retry)",
        "Failure rate: 2.3% (2 runs failed on every attempt)",
        "",
        "Days with runs, newest first",
        "Date (UTC)  Runs  Passed  Flaky  Failed  Mean duration",
        "2026-12-17    44      44      0       0           3.7s",
        "2026-12-16    23      20      1       2           3.8s",
        "",
        "URL: https://app.argos-ci.com/acme/web/test-insights/853",
      ].join("\n"),
    );
  });

  it("names a test file, and a test without runs", () => {
    const output = formatTestCase({
      ...testCase,
      titlePath: [],
      variant: null,
      runCount: 0,
      passedCount: 0,
      failedCount: 0,
      failureRate: null,
      flakyCount: 0,
      flakyRate: null,
      meanDurationMs: null,
      days: [{ ...day, date: "2026-12-17" }],
    });
    expect(output).toContain("Test file 853");
    expect(output).not.toContain("Title:");
    expect(output).toContain("Variant: -");
    expect(output).toContain("Mean duration: - (");
    expect(output).toContain("Flaky rate: - (0 runs passed on a retry)");
    expect(output).not.toContain("Days with runs");
  });

  it("shows only the 14 latest days with runs", () => {
    const days = Array.from({ length: 20 }, (_, index) => ({
      ...day,
      date: `2026-12-${String(index + 1).padStart(2, "0")}`,
      runCount: 1,
      passedCount: 1,
    }));
    const output = formatTestCase({ ...testCase, days });
    expect(output).toContain(
      "Days with runs, newest first (14 of 20, --json has every day)",
    );
    expect(output).toContain("2026-12-20");
    expect(output).toContain("2026-12-07");
    expect(output).not.toContain("2026-12-06");
  });
});

const testCaseRun: TestCaseRun = {
  createdAt: "2026-12-16T12:45:10.000Z",
  result: "failed",
  attempts: 3,
  durationMs: 13_000,
  suite: "e2e",
  branch: "main",
  commit: "7aa4780f00000000000000000000000000000000",
  ciProvider: "github-actions",
  runId: "49799226846",
  runAttempt: 2,
};

describe("formatTestCaseRuns", () => {
  it("lists a test's runs, and no duration for a skipped one", () => {
    expect(
      formatTestCaseRuns([
        testCaseRun,
        {
          ...testCaseRun,
          result: "skipped",
          attempts: 1,
          durationMs: 0,
          runId: null,
          runAttempt: null,
        },
      ]),
    ).toBe(
      [
        "Runs (2)",
        "",
        "Date (UTC)        Result   Duration  Attempts  Suite  Branch  Commit   CI run",
        "2026-12-16 12:45  failed        13s         3  e2e    main    7aa4780  49799226846 (attempt 2)",
        "2026-12-16 12:45  skipped         -         1  e2e    main    7aa4780  -",
      ].join("\n"),
    );
  });

  it("says when there is no run", () => {
    expect(formatTestCaseRuns([])).toBe("No runs found.");
  });
});
