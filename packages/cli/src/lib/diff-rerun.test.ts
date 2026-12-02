import { describe, expect, it, vi } from "vitest";
import { CliError } from "./cli-error";
import { rerunDiff, type DiffRerun } from "./diff-rerun";
import type { BuildTarget } from "./target";

function rerunWith(status: DiffRerun["status"]): DiffRerun {
  return {
    id: "7",
    status,
    diff: "relaxed",
    total: null,
    skipped: null,
    snapshots: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  };
}

const ok = (data: DiffRerun) => ({
  data,
  response: new Response(null, { status: 200 }),
});

/** A client answering the POST, then each GET, with these statuses. */
function createTarget(...statuses: DiffRerun["status"][]) {
  const [first, ...rest] = statuses.map(rerunWith);
  const POST = vi.fn(async () => ok(first!));
  const GET = vi.fn(async () => ok(rest.shift()!));
  const target = {
    client: { POST, GET },
    owner: "acme",
    project: "web",
    buildNumber: "42",
  } as unknown as BuildTarget;
  return { target, POST, GET };
}

describe("rerunDiff", () => {
  it("returns a rerun that completes while the request waits", async () => {
    const { target, POST, GET } = createTarget("complete");

    const rerun = await rerunDiff(target, "relaxed");

    expect(rerun.status).toBe("complete");
    expect(POST).toHaveBeenCalledExactlyOnceWith(
      "/projects/{owner}/{project}/builds/{buildNumber}/diff-reruns",
      {
        params: {
          path: { owner: "acme", project: "web", buildNumber: "42" },
          query: { wait: "20" },
        },
        body: { diff: "relaxed" },
      },
    );
    expect(GET).not.toHaveBeenCalled();
  });

  it("gets the rerun again until it completes", async () => {
    const { target, GET } = createTarget("pending", "running", "complete");

    const rerun = await rerunDiff(target, "relaxed");

    expect(rerun.status).toBe("complete");
    expect(GET).toHaveBeenCalledTimes(2);
    expect(GET).toHaveBeenLastCalledWith(
      "/projects/{owner}/{project}/builds/{buildNumber}/diff-reruns/{rerunId}",
      {
        params: {
          path: {
            owner: "acme",
            project: "web",
            buildNumber: "42",
            rerunId: "7",
          },
          query: { wait: "20" },
        },
      },
    );
  });

  it("fails when the rerun fails", async () => {
    const { target } = createTarget("running", "error");

    await expect(rerunDiff(target, "relaxed")).rejects.toThrow(
      new CliError("The rerun failed. Run the same command again to retry it."),
    );
  });
});
