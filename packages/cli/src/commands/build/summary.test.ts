import { Command } from "commander";
import { describe, expect, it } from "vitest";
import { buildCommand } from ".";
import { API_BASE_URL, json, mockApi } from "../../test-utils/mock-api";

const api = mockApi({ ARGOS_PROJECT: "", ARGOS_TOKEN: "" });

async function runCli(...args: string[]): Promise<void> {
  const program = new Command().exitOverride();
  buildCommand(program);
  await program.parseAsync(
    ["build", "summary", ...args, "--project", "acme/web", "--token", "token"],
    { from: "user" },
  );
}

const SUMMARY_URL = `${API_BASE_URL}projects/acme/web/builds/42/summary`;

const group = {
  group: "nav",
  status: "changed",
  count: 12,
  example: {
    baseUrl: "https://files.argos.test/base",
    headUrl: "https://files.argos.test/head",
    diffUrl: "https://files.argos.test/mask",
  },
  diffs: [
    {
      id: "901",
      name: "home.png",
      pageUrl: "http://localhost:3000/",
      viewport: { width: 1280, height: 720 },
      score: 0.012,
      testId: "WEB-1",
      flakiness: 0.05,
      changeId: "WEB-1-v1",
      occurrences: 1,
      regions: [{ x: 0, y: 0, width: 1280, height: 64 }],
      moves: [{ x: 0, y: 80, width: 1280, height: 400, dx: 0, dy: 16 }],
      textDiff: '- link "Docs"\n+ link "Documentation"',
    },
  ],
};

const summary = {
  number: 42,
  url: "https://app.argos-ci.com/acme/web/builds/42",
  name: "default",
  type: "check",
  subset: false,
  status: "changes-detected",
  conclusion: "changes-detected",
  stats: {
    total: 20,
    changed: 12,
    added: 1,
    removed: 0,
    unchanged: 7,
    ignored: 0,
    failure: 0,
    retryFailure: 0,
  },
  head: { sha: "abc123", branch: "feat/nav" },
  base: {
    sha: "def456",
    branch: "main",
    build: { number: 40, url: "https://app.argos-ci.com/acme/web/builds/40" },
  },
  pullRequests: [
    {
      number: 7,
      title: "New navigation",
      url: "https://github.com/acme/web/pull/7",
    },
  ],
  identicalBuild: {
    number: 41,
    url: "https://app.argos-ci.com/acme/web/builds/41",
    sha: "aaa111",
    status: "accepted",
    reviews: [
      {
        state: "approved",
        user: { id: "1", slug: "ana", name: "Ana" },
        agent: { id: "claude-code", name: "Claude Code" },
        date: "2027-01-02T10:00:00.000Z",
      },
    ],
  },
  metadataChanges: [
    { field: "browser.version", base: "141", head: "142", count: 12 },
  ],
  groups: [group],
  pageInfo: { total: 2, page: 1, perPage: 1 },
};

describe("argos build summary", () => {
  it("prints what points at the cause of each change", async () => {
    api.respond = () => json(summary);
    await runCli("42", "--limit", "1");
    expect(api.requests).toHaveLength(1);
    expect(api.requests[0]?.url).toBe(`${SUMMARY_URL}?page=1&perPage=1`);
    expect(api.stdout.join("\n")).toBe(
      [
        "Build #42 [changes-detected]",
        "Name: default",
        "Snapshots: total 20, changed 12, added 1, removed 0, unchanged 7",
        "Pull request: #7 New navigation https://github.com/acme/web/pull/7",
        "Head: feat/nav abc123",
        "Baseline: main def456 (build #40)",
        "Same changes as: build #41 [accepted] https://app.argos-ci.com/acme/web/builds/41",
        "  approved by Ana (@ana) via Claude Code, 2027-01-02T10:00:00.000Z",
        "Captured differently:",
        "  browser.version: 141 → 142 (12 snapshots)",
        "URL: https://app.argos-ci.com/acme/web/builds/42",
        "",
        "Changes (2 groups)",
        "",
        "12 snapshots [changed] · group nav",
        "  Mask: https://files.argos.test/mask",
        "  Base file: https://files.argos.test/base",
        "  Head file: https://files.argos.test/head",
        "  home.png · 901 · 1280x720",
        "    Page: http://localhost:3000/",
        "    Score: 0.012",
        "    Flakiness: 0.05",
        "    Change: WEB-1-v1 · 1 occurrence",
        "    Changed: 1280x64 at 0,0",
        "    Moved: 1280x400 at 0,80 by 0,16",
        "    Text diff:",
        '      - link "Docs"',
        '      + link "Documentation"',
        "  and 11 more: see `argos build snapshots`",
        "",
        "1 more group: pass --limit 2 to see every change.",
      ].join("\n"),
    );
  });

  it("follows pagination up to the limit, and prints one summary as JSON", async () => {
    const groups = Array.from({ length: 70 }, (_, index) => ({
      ...group,
      group: String(index),
    }));
    api.respond = ({ url }) => {
      const page = Number(new URL(url).searchParams.get("page"));
      return json({
        ...summary,
        groups: groups.slice((page - 1) * 50, page * 50),
        pageInfo: { total: 70, page, perPage: 50 },
      });
    };
    await runCli("42", "--limit", "60", "--json");
    expect(api.requests.map((request) => request.url)).toEqual([
      `${SUMMARY_URL}?page=1&perPage=50`,
      `${SUMMARY_URL}?page=2&perPage=50`,
    ]);
    expect(JSON.parse(api.stdout.join("\n"))).toEqual({
      ...summary,
      groups: groups.slice(0, 60),
      pageInfo: { total: 70, page: 1, perPage: 60 },
    });
  });

  it.each([
    ["no-changes", "no-changes", "No changes to review."],
    ["progress", null, "Still processing. Try again in a moment."],
    ["expired", null, "Argos did not compare this build."],
  ])(
    "says why a %s build lists no changes",
    async (status, conclusion, message) => {
      api.respond = () =>
        json({
          ...summary,
          status,
          conclusion,
          groups: [],
          pageInfo: { total: 0, page: 1, perPage: 20 },
        });
      await runCli("42");
      expect(api.stdout.join("\n")).toMatch(new RegExp(`\n\n${message}$`));
    },
  );
});
