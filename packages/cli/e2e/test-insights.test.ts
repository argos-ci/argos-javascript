import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

import { getRequiredEnv, run, type CommandError } from "./utils";

const projectToken = getRequiredEnv("ARGOS_TOKEN");

const baseEnv: NodeJS.ProcessEnv = {
  ...process.env,
  HOME: mkdtempSync(join(tmpdir(), "argos-cli-e2e-")),
  ARGOS_API_BASE_URL: process.env.ARGOS_API_BASE_URL,
  ARGOS_TOKEN: "",
  ARGOS_PROJECT: "",
};

/** Read with the e2e project API key, which identifies its own project. */
function runWithProjectToken(args: string[]) {
  return run(args, { ...baseEnv, ARGOS_TOKEN: projectToken });
}

function expectRunToFail(args: string[]): CommandError {
  try {
    run(args, baseEnv);
  } catch (error) {
    return error as CommandError;
  }
  throw new Error(
    `Expected command to fail: node bin/argos-cli.js ${args.join(" ")}`,
  );
}

describe("argos test-insights", () => {
  test("fails when no token is provided", () => {
    const error = expectRunToFail(["test-insights"]);
    expect(error.status).not.toBe(0);
    expect(error.stderr).toContain("No Argos token found");
  });

  test("fails on an unknown time zone", () => {
    const error = expectRunToFail([
      "test-insights",
      "--time-zone",
      "Mars/Olympus",
      "--token",
      projectToken,
    ]);
    expect(error.stderr).toContain('Unknown time zone "Mars/Olympus"');
  });

  test("reads the project's insights as JSON", () => {
    const insights = JSON.parse(
      runWithProjectToken(["test-insights", "--json"]).stdout,
    );
    expect(Array.isArray(insights.suites)).toBe(true);
  });

  test("prints them as a table", () => {
    const { stdout } = runWithProjectToken(["test-insights"]);
    expect(stdout).toMatch(/^Test insights for [^/\s]+\/[^/\s]+$/m);
  });
});

describe("argos test-run list", () => {
  test("lists the project's runs as JSON", () => {
    const runs = JSON.parse(
      runWithProjectToken(["test-run", "list", "--limit", "3", "--json"])
        .stdout,
    );
    expect(Array.isArray(runs)).toBe(true);
    expect(runs.length).toBeLessThanOrEqual(3);
  });
});

describe("argos test-case", () => {
  test("ranks the project's tests, and reads the first one and its runs", () => {
    const ranking = JSON.parse(
      runWithProjectToken([
        "test-case",
        "list",
        "--ranking",
        "slowest-tests",
        "--json",
      ]).stdout,
    );
    expect(typeof ranking.totalCount).toBe("number");
    expect(Array.isArray(ranking.testCases)).toBe(true);

    const first = ranking.testCases[0];
    if (!first) {
      return;
    }
    const testCase = JSON.parse(
      runWithProjectToken(["test-case", "get", first.id, "--json"]).stdout,
    );
    expect(testCase.id).toBe(first.id);
    const runs = JSON.parse(
      runWithProjectToken([
        "test-case",
        "runs",
        first.id,
        "--limit",
        "2",
        "--json",
      ]).stdout,
    );
    expect(runs.length).toBeLessThanOrEqual(2);
  });

  test("lists the variants", () => {
    const variants = JSON.parse(
      runWithProjectToken(["test-case", "variants", "--json"]).stdout,
    );
    expect(Array.isArray(variants)).toBe(true);
  });

  test("fails on a test that does not exist", () => {
    const error = expectRunToFail([
      "test-case",
      "get",
      "999999999999",
      "--token",
      projectToken,
    ]);
    expect(error.stderr).toContain("Test not found");
  });
});
