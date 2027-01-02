import { Command } from "commander";
import { describe, expect, it } from "vitest";

import { accountCommand } from ".";
import {
  API_BASE_URL as BASE_URL,
  json,
  mockApi,
} from "../../test-utils/mock-api";

const api = mockApi({ ARGOS_ACCOUNT: "", ARGOS_TOKEN: "" });

async function runCli(...args: string[]): Promise<string> {
  const program = new Command().exitOverride();
  accountCommand(program);
  await program.parseAsync(
    ["account", "test-minutes", "--account", "acme", "--token", "pat", ...args],
    { from: "user" },
  );
  return api.stdout.join("\n");
}

const usage = {
  periodStartDate: "2027-01-01T00:00:00.000Z",
  periodEndDate: "2027-02-01T00:00:00.000Z",
  testMinutes: 24_320,
  includedTestMinutes: 10_000,
  additionalTestMinutesCost: 21.48,
  limitedBy: "spend_limit",
  suites: [
    {
      project: { id: "1", name: "web" },
      suite: "e2e",
      testMinutes: 24_310,
      freeTestMinutes: [{ reason: "first_runs", testMinutes: 1200 }],
    },
    { project: null, suite: null, testMinutes: 10, freeTestMinutes: [] },
  ],
};

describe("argos account test-minutes", () => {
  it("shows the usage, the limit reached and the split by suite", async () => {
    api.respond = () => json(usage);
    const stdout = await runCli();
    expect(api.requests).toHaveLength(1);
    expect(api.requests[0]).toMatchObject({
      method: "GET",
      url: `${BASE_URL}accounts/acme/test-minutes`,
    });
    expect(stdout).toBe(
      [
        "Test minutes: 24320 / 10000",
        "Period: 2027-01-01T00:00:00.000Z → 2027-02-01T00:00:00.000Z",
        "Additional cost: 21.48",
        "The team reached its spend limit: Argos no longer balances the tests of new commits. Raise the limit, or wait for the next period.",
        "",
        "Project         Suite  Test minutes  Free test minutes",
        "web             e2e          24,310  1,200 (first balanced runs)",
        "Other projects  -                10  -",
      ].join("\n"),
    );
  });

  it("prints JSON as the API gives it", async () => {
    api.respond = () => json(usage);
    expect(JSON.parse(await runCli("--json"))).toEqual(usage);
  });
});
