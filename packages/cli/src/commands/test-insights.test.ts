import { Command } from "commander";
import { describe, expect, it } from "vitest";
import { testCaseCommand } from "./test-case";
import { testInsightsCommand } from "./test-insights";
import { testRunCommand } from "./test-run";
import {
  API_BASE_URL as BASE_URL,
  json,
  mockApi,
} from "../test-utils/mock-api";

const api = mockApi({ ARGOS_PROJECT: "", ARGOS_TOKEN: "" });

async function runCli(...args: string[]): Promise<void> {
  const program = new Command().exitOverride();
  testInsightsCommand(program);
  testRunCommand(program);
  testCaseCommand(program);
  await program.parseAsync([...args, "--token", "pat"], { from: "user" });
}

const PROJECT_URL = `${BASE_URL}projects/acme/web`;

const run = {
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

const testCase = {
  id: "145",
  file: "tests/automation.spec.ts",
  titlePath: ["sends an email"],
  variant: "chromium",
  suites: ["e2e"],
  url: "https://app.argos-ci.com/acme/web/test-insights/145",
};

const testCaseRun = {
  createdAt: "2026-12-16T12:45:10.000Z",
  result: "flaky",
  attempts: 2,
  durationMs: 13_000,
  suite: "e2e",
  branch: "main",
  commit: "7aa4780f00000000000000000000000000000000",
  ciProvider: "github-actions",
  runId: "49799226846",
  runAttempt: 1,
};

describe("argos test-insights", () => {
  it("reads the project's insights in UTC by default, and prints JSON as the API gives it", async () => {
    const insights = { suites: [] };
    api.respond = () => json(insights);
    await runCli("test-insights", "--project", "acme/web", "--json");
    expect(api.requests).toHaveLength(1);
    expect(api.requests[0]).toMatchObject({
      method: "GET",
      url: `${PROJECT_URL}/test-insights?timeZone=UTC`,
    });
    expect(api.requests[0]?.headers.get("authorization")).toBe("Bearer pat");
    expect(JSON.parse(api.stdout.join("\n"))).toEqual(insights);
  });

  it("filters by suite, in the time zone given", async () => {
    api.respond = () => json({ suites: [] });
    await runCli(
      "test-insights",
      "--project",
      "acme/web",
      "--suite",
      "e2e",
      "--time-zone",
      "Europe/Paris",
    );
    expect(api.requests[0]?.url).toBe(
      `${PROJECT_URL}/test-insights?timeZone=Europe%2FParis&suite=e2e`,
    );
    expect(api.stdout.join("\n")).toContain(
      "Days and months start in Europe/Paris.",
    );
  });

  it("falls back to the project of a project API key", async () => {
    api.respond = (request) =>
      request.url === `${BASE_URL}project`
        ? json({ name: "web", account: { slug: "acme" } })
        : json({ suites: [] });
    await runCli("test-insights");
    expect(api.requests.map((request) => request.url)).toEqual([
      `${BASE_URL}project`,
      `${PROJECT_URL}/test-insights?timeZone=UTC`,
    ]);
    expect(api.stdout.join("\n")).toContain("Test insights for acme/web");
  });
});

describe("argos test-run list", () => {
  it("lists runs of a suite and branch, following pagination up to --limit", async () => {
    api.respond = (request) => {
      const page = new URL(request.url).searchParams.get("page");
      return json({
        results: page === "1" ? [run, run] : [run],
        pageInfo: { total: 3, page: Number(page), perPage: 2 },
      });
    };
    await runCli(
      "test-run",
      "list",
      "--project",
      "acme/web",
      "--suite",
      "e2e",
      "--branch",
      "main",
      "--limit",
      "2",
      "--json",
    );
    expect(api.requests).toHaveLength(1);
    expect(api.requests[0]?.url).toBe(
      `${PROJECT_URL}/test-runs?page=1&perPage=2&suite=e2e&branch=main`,
    );
    expect(JSON.parse(api.stdout.join("\n"))).toEqual([run, run]);
  });

  it("prints a table of runs, durations kept in milliseconds in JSON only", async () => {
    api.respond = () =>
      json({ results: [run], pageInfo: { total: 1, page: 1, perPage: 100 } });
    await runCli("test-run", "list", "--project", "acme/web");
    const output = api.stdout.join("\n");
    expect(output).toContain("Test runs (1)");
    expect(output).toContain("1m 9s");
    expect(output).not.toContain("69324");
  });
});

describe("argos test-case", () => {
  it("lists a ranking, filtered by suite and variant", async () => {
    const ranking = {
      totalCount: 1,
      testCases: [
        {
          ...testCase,
          runCount: 92,
          failedCount: 0,
          failureRate: 0,
          flakyCount: 2,
          flakyRate: 2 / 92,
          meanDurationMs: 3715,
          durationChange: null,
          lastFailedOn: null,
          lastFlakyOn: "2026-12-17",
        },
      ],
    };
    api.respond = () => json(ranking);
    await runCli(
      "test-case",
      "list",
      "--project",
      "acme/web",
      "--ranking",
      "flaky",
      "--suite",
      "e2e",
      "--variant",
      "chromium",
    );
    expect(api.requests[0]?.url).toBe(
      `${PROJECT_URL}/test-cases?ranking=flaky&suite=e2e&variant=chromium`,
    );
    expect(api.stdout.join("\n")).toContain("Flaky tests (1), last 30 days");
  });

  it("requires a ranking, and rejects one the API does not know", async () => {
    await expect(
      runCli("test-case", "list", "--project", "acme/web"),
    ).rejects.toThrow("required option '--ranking <ranking>' not specified");
    await expect(
      runCli("test-case", "list", "--project", "acme/web", "--ranking", "slow"),
    ).rejects.toThrow("Allowed choices are slowest-files, slowest-tests");
    expect(api.requests).toHaveLength(0);
  });

  it("fetches a test", async () => {
    api.respond = () =>
      json({
        ...testCase,
        runCount: 0,
        passedCount: 0,
        failedCount: 0,
        failureRate: null,
        flakyCount: 0,
        flakyRate: null,
        meanDurationMs: null,
        days: [],
      });
    await runCli("test-case", "get", "145", "--project", "acme/web");
    expect(api.requests[0]?.url).toBe(`${PROJECT_URL}/test-cases/145`);
    expect(api.stdout.join("\n")).toContain("Test 145");
  });

  it("lists a test's runs of one result", async () => {
    api.respond = () =>
      json({
        results: [testCaseRun],
        pageInfo: { total: 1, page: 1, perPage: 100 },
      });
    await runCli(
      "test-case",
      "runs",
      "145",
      "--project",
      "acme/web",
      "--result",
      "flaky",
      "--json",
    );
    expect(api.requests[0]?.url).toBe(
      `${PROJECT_URL}/test-cases/145/runs?page=1&perPage=100&result=flaky`,
    );
    expect(JSON.parse(api.stdout.join("\n"))).toEqual([testCaseRun]);
  });

  it("lists the variants of a suite", async () => {
    api.respond = () => json({ variants: ["chromium", "firefox"] });
    await runCli(
      "test-case",
      "variants",
      "--project",
      "acme/web",
      "--suite",
      "e2e",
      "--json",
    );
    expect(api.requests[0]?.url).toBe(
      `${PROJECT_URL}/test-case-variants?suite=e2e`,
    );
    expect(JSON.parse(api.stdout.join("\n"))).toEqual(["chromium", "firefox"]);
  });
});
