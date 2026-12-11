import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { automationCommand } from "./index";

const BASE_URL = "https://api.argos.test/v2/";
const RULES_URL = `${BASE_URL}projects/acme/web/automation-rules`;

type RecordedRequest = {
  method: string;
  url: string;
  headers: Headers;
  body: unknown;
};

const graph = {
  version: 1,
  trigger: {
    events: ["build.completed"],
    when: {
      match: "all",
      conditions: [{ type: "build-conclusion", value: "changes-detected" }],
    },
  },
  steps: [
    {
      id: "notify",
      type: "action",
      action: {
        type: "sendSlackMessage",
        payload: { slackId: "C1", name: "builds" },
      },
    },
  ],
};

const rule = {
  id: "12",
  name: "Post in Slack when a build needs review",
  active: true,
  linear: true,
  graph,
  events: ["build.completed"],
  conditions: graph.trigger.when.conditions,
  actions: [{ action: "sendSlackMessage", actionPayload: { channelId: "C1" } }],
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
};

const run = {
  id: "300",
  event: "build.completed",
  status: "success",
  buildNumber: 42,
  visitedNodeIds: ["notify"],
  waitStepId: null,
  waitUntil: null,
  cancelReason: null,
  actionRuns: [
    {
      id: "400",
      stepId: "notify",
      action: "sendSlackMessage",
      status: "success",
      failureReason: null,
      completedAt: "2026-12-01T10:00:01.000Z",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
  ],
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:01.000Z",
};

let requests: RecordedRequest[];
let respond: (request: RecordedRequest) => Response;
let stdout: string[];

beforeEach(() => {
  requests = [];
  stdout = [];
  vi.stubEnv("ARGOS_API_BASE_URL", BASE_URL);
  vi.stubEnv("ARGOS_PROJECT", "");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: Request) => {
      const text = await input.text();
      const request = {
        method: input.method,
        url: input.url,
        headers: input.headers,
        body: text ? JSON.parse(text) : undefined,
      };
      requests.push(request);
      return respond(request);
    }),
  );
  vi.spyOn(console, "log").mockImplementation((line: unknown) => {
    stdout.push(String(line));
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function runCli(...args: string[]): Promise<void> {
  const program = new Command().exitOverride();
  automationCommand(program);
  await program.parseAsync(
    ["automation", ...args, "--project", "acme/web", "--token", "pat"],
    { from: "user" },
  );
}

/** Make the CLI's `process.exit(1)` on a failed command throw instead. */
function captureFailure() {
  const stderr: string[] = [];
  vi.spyOn(console, "error").mockImplementation((line: unknown) => {
    stderr.push(String(line));
  });
  vi.spyOn(process, "exit").mockImplementation((code) => {
    throw new Error(`exit ${code}`);
  });
  return stderr;
}

describe("argos automation", () => {
  it("lists the paused rules with --active false", async () => {
    respond = () =>
      json({
        results: [{ ...rule, active: false }],
        pageInfo: { total: 1, page: 1, perPage: 100 },
      });
    await runCli("list", "--active", "false", "--json");
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      method: "GET",
      url: `${RULES_URL}?page=1&perPage=100&active=false`,
    });
    expect(requests[0]?.headers.get("authorization")).toBe("Bearer pat");
    expect(JSON.parse(stdout.join("\n"))).toEqual([{ ...rule, active: false }]);
  });

  it("creates a rule from a graph", async () => {
    respond = () => json(rule, 201);
    const definition = { name: rule.name, graph };
    await runCli("create", "--definition", JSON.stringify(definition));
    expect(requests[0]).toMatchObject({
      method: "POST",
      url: RULES_URL,
      body: definition,
    });
    expect(stdout.join("\n")).toContain(`Rule ${rule.name} [active]`);
  });

  it("updates a rule from a definition file", async () => {
    respond = () => json(rule);
    const definition = { name: rule.name, graph };
    const dir = mkdtempSync(join(tmpdir(), "argos-automation-"));
    const file = join(dir, "rule.json");
    writeFileSync(file, JSON.stringify(definition));
    await runCli("update", "12", "--definition-file", file, "--json");
    expect(requests[0]).toMatchObject({
      method: "PUT",
      url: `${RULES_URL}/12`,
      body: definition,
    });
  });

  it.each(["pause", "deactivate"])(
    "pauses a rule with `%s`",
    async (command) => {
      respond = () => json({ ...rule, active: false });
      await runCli(command, "12");
      expect(requests[0]).toMatchObject({
        method: "POST",
        url: `${RULES_URL}/12/deactivate`,
      });
      expect(stdout.join("\n")).toContain("[paused]");
    },
  );

  it("resumes a rule", async () => {
    respond = () => json(rule);
    await runCli("resume", "12", "--json");
    expect(requests[0]).toMatchObject({
      method: "POST",
      url: `${RULES_URL}/12/activate`,
    });
    expect(JSON.parse(stdout.join("\n"))).toMatchObject({ active: true });
  });

  it("deletes a rule", async () => {
    respond = () => new Response(null, { status: 204 });
    await runCli("delete", "12", "--json");
    expect(requests[0]).toMatchObject({
      method: "DELETE",
      url: `${RULES_URL}/12`,
    });
    expect(JSON.parse(stdout.join("\n"))).toEqual({
      deleted: true,
      ruleId: "12",
    });
  });

  it("lists a rule's runs, following pagination up to --limit", async () => {
    respond = ({ url }) => {
      const page = new URL(url).searchParams.get("page");
      return json({
        results: [{ ...run, id: `30${page}` }],
        pageInfo: { total: 5, page: Number(page), perPage: 1 },
      });
    };
    await runCli("runs", "12", "--limit", "2", "--json");
    expect(requests.map(({ url }) => url)).toEqual([
      `${RULES_URL}/12/runs?page=1&perPage=2`,
      `${RULES_URL}/12/runs?page=2&perPage=2`,
    ]);
    expect(
      JSON.parse(stdout.join("\n")).map(({ id }: { id: string }) => id),
    ).toEqual(["301", "302"]);
  });

  it("lists what actions can reach", async () => {
    respond = () =>
      json({
        slack: { workspace: "Acme", upToDate: true },
        msTeamsChannels: [],
        discordChannels: [{ id: "5", name: "builds" }],
        webhooks: null,
        members: [{ id: "7", slug: "jane", name: "Jane" }],
        emailAddresses: [],
      });
    await runCli("targets");
    expect(requests[0]).toMatchObject({
      method: "GET",
      url: `${BASE_URL}projects/acme/web/automation-actions/targets`,
    });
    const output = stdout.join("\n");
    expect(output).toContain("Discord channels (1)\n  builds · 5");
    expect(output).toContain("Members (1)\n  Jane (@jane) · 7");
  });

  it("sends actions as a test", async () => {
    respond = () => json({ event: "build.completed", buildNumber: 42 });
    const actions = [{ type: "sendSlackMessage", payload: { name: "builds" } }];
    await runCli(
      "test",
      "--event",
      "build.completed",
      "--actions",
      JSON.stringify(actions),
    );
    expect(requests[0]).toMatchObject({
      method: "POST",
      url: `${BASE_URL}projects/acme/web/automation-actions/test`,
      body: { event: "build.completed", actions },
    });
    expect(stdout.join("\n")).toBe(
      "Test sent for build.completed, about build 42.",
    );
  });

  it("refuses actions that are not an array before calling the API", async () => {
    respond = () => json({});
    const stderr = captureFailure();
    await expect(
      runCli(
        "test",
        "--event",
        "build.completed",
        "--actions",
        '{ "type": "sendSlackMessage", "payload": { "name": "builds" } }',
      ),
    ).rejects.toThrow("exit 1");
    expect(requests).toHaveLength(0);
    expect(stderr.join("\n")).toMatch(/must be a JSON array/);
  });

  it("rejects an unknown event before calling the API", async () => {
    respond = () => json({});
    vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    await expect(
      runCli("test", "--event", "build.created", "--actions", "[]"),
    ).rejects.toThrow(/build\.created/);
    expect(requests).toHaveLength(0);
  });

  it("sends an email confirmation again", async () => {
    respond = () => json({ email: "jane@example.com", status: "pending" });
    await runCli("resend-confirmation", "jane@example.com");
    expect(requests[0]).toMatchObject({
      method: "POST",
      url: `${BASE_URL}projects/acme/web/automation-actions/email-confirmations`,
      body: { email: "jane@example.com" },
    });
    expect(stdout.join("\n")).toContain(
      "Confirmation email sent to jane@example.com [pending]",
    );
  });
});
