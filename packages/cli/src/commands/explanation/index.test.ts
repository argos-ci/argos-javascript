import { Command } from "commander";
import { describe, expect, it, vi } from "vitest";
import { explanationCommand } from ".";
import { API_BASE_URL, json, mockApi } from "../../test-utils/mock-api";

const api = mockApi({ ARGOS_PROJECT: "", ARGOS_TOKEN: "" });

async function runCli(...args: string[]): Promise<void> {
  const program = new Command().exitOverride();
  explanationCommand(program);
  await program.parseAsync(
    ["explanation", ...args, "--project", "acme/web", "--token", "token"],
    { from: "user" },
  );
}

const EXPLANATIONS_URL = `${API_BASE_URL}projects/acme/web/builds/42/explanations`;

const explanation = {
  id: "7",
  buildNumber: 41,
  verdict: "expected",
  reason: "The navigation is 16px taller.",
  screenshotDiffIds: ["901", "902"],
  user: { id: "1", slug: "ana", name: "Ana" },
  agent: { id: "claude-code", name: "Claude Code" },
  createdAt: "2027-01-02T10:00:00.000Z",
  updatedAt: "2027-01-02T10:00:00.000Z",
};

const EXPLANATION_TEXT = [
  "Explanation #7 [expected]",
  "Author: Ana (@ana) via Claude Code",
  "Written on: build #41, 2027-01-02T10:00:00.000Z",
  "Covers: 2 diffs (901, 902)",
  "",
  "  The navigation is 16px taller.",
].join("\n");

describe("argos explanation", () => {
  it("lists the explanations and the changes they leave out", async () => {
    api.respond = () =>
      json({
        explanations: [explanation],
        unexplainedScreenshotDiffIds: ["903"],
      });
    await runCli("list", "42");
    expect(api.requests[0]).toMatchObject({
      method: "GET",
      url: EXPLANATIONS_URL,
    });
    expect(api.stdout.join("\n")).toBe(
      [
        "Explanations (1)",
        "",
        EXPLANATION_TEXT,
        "",
        "Not explained: 1 diff (903)",
      ].join("\n"),
    );
  });

  it("creates an explanation covering several diffs", async () => {
    api.respond = () => json(explanation, 201);
    await runCli(
      "create",
      "42",
      "--verdict",
      "expected",
      "--reason",
      "The navigation is 16px taller.",
      "--diff",
      "901",
      "902",
    );
    expect(api.requests[0]).toMatchObject({
      method: "POST",
      url: EXPLANATIONS_URL,
      body: {
        verdict: "expected",
        reason: "The navigation is 16px taller.",
        screenshotDiffIds: ["901", "902"],
      },
    });
    expect(api.stdout.join("\n")).toBe(EXPLANATION_TEXT);
  });

  it("updates only what is passed", async () => {
    api.respond = () =>
      json({ ...explanation, updatedAt: "2027-01-02T11:00:00.000Z" });
    await runCli("update", "42", "7", "--verdict", "unsure");
    expect(api.requests[0]).toMatchObject({
      method: "PATCH",
      url: `${EXPLANATIONS_URL}/7`,
    });
    expect(api.requests[0]?.body).toEqual({ verdict: "unsure" });
    expect(api.stdout.join("\n")).toContain(
      [
        "Written on: build #41, 2027-01-02T10:00:00.000Z",
        "Updated: 2027-01-02T11:00:00.000Z",
      ].join("\n"),
    );
  });

  it("refuses an update that changes nothing", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const exit = vi.spyOn(process, "exit").mockImplementation(() => {
      throw new Error("exit");
    });
    await expect(runCli("update", "42", "7")).rejects.toThrow("exit");
    expect(exit).toHaveBeenCalledWith(1);
    expect(api.requests).toHaveLength(0);
  });

  it("deletes an explanation", async () => {
    api.respond = () => json(explanation);
    await runCli("delete", "42", "7");
    expect(api.requests[0]).toMatchObject({
      method: "DELETE",
      url: `${EXPLANATIONS_URL}/7`,
    });
    expect(api.stdout.join("\n")).toBe("Explanation #7 deleted.");
  });
});
