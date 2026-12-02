import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Context } from "../types";
import service from "./github-actions";
import {
  createMergeCommitFixture,
  type MergeCommitFixture,
} from "./merge-commit-fixture";

describe("#getMergeBaseCommitSha", () => {
  let repo: MergeCommitFixture;
  let eventPath: string;

  function writeEventPayload(input: { baseRef: string; headSha?: string }) {
    writeFileSync(
      eventPath,
      JSON.stringify({
        pull_request: {
          number: 1,
          head: { ref: "feature", sha: input.headSha ?? repo.featureSha },
          base: { ref: input.baseRef },
        },
      }),
    );
  }

  function createContext(env: Record<string, string>): Context {
    return {
      env: {
        GITHUB_ACTIONS: "true",
        GITHUB_EVENT_NAME: "pull_request",
        GITHUB_EVENT_PATH: eventPath,
        GITHUB_SHA: repo.mergeSha,
        ...env,
      },
    };
  }

  beforeEach(() => {
    // The test-merge commit GitHub checks out on a "pull_request" event.
    repo = createMergeCommitFixture();
    eventPath = join(repo.root, "event.json");
    writeEventPayload({ baseRef: "main" });
  });

  afterEach(() => {
    repo.cleanup();
  });

  it("returns the base commit merged into the test-merge commit", async () => {
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({}),
    );
    expect(sha).toBe(repo.mainSha);
  });

  it("falls back to the merge base when the pull request head is checked out", async () => {
    // A workflow checking out `github.event.pull_request.head.sha` instead of
    // the test-merge commit: the screenshots don't contain the base branch
    // changes, so the merge base is the right base commit.
    repo.git("checkout", "--detach", repo.featureSha);
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({}),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("falls back to the merge base on another event", async () => {
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({ GITHUB_EVENT_NAME: "push" }),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("falls back to the merge base when the base is not the pull request base branch", async () => {
    // A build with a "referenceBranch" overriding the pull request base branch.
    writeEventPayload({ baseRef: "release" });
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({}),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("falls back to the merge base when the event payload is missing", async () => {
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({ GITHUB_EVENT_PATH: join(repo.root, "missing.json") }),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("returns the base commit when the payload head is stale", async () => {
    // A push landing between the event and the merge ref being recomputed
    // leaves "pull_request.head.sha" behind the test-merge commit that is
    // actually checked out. GITHUB_REF still names the merge ref, so the build
    // must be baselined against the commit GitHub merged in.
    writeEventPayload({ baseRef: "main", headSha: repo.forkSha });
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({ GITHUB_REF: "refs/pull/1/merge" }),
    );
    expect(sha).toBe(repo.mainSha);
  });

  it("falls back to the merge base on a stale payload without the merge ref", async () => {
    // Without GITHUB_REF naming the merge ref, the payload is the only way to
    // tell GitHub's test merge apart from a merge the author made.
    writeEventPayload({ baseRef: "main", headSha: repo.forkSha });
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({}),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("ignores the merge ref of another pull request", async () => {
    writeEventPayload({ baseRef: "main", headSha: repo.forkSha });
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({ GITHUB_REF: "refs/pull/2/merge" }),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("falls back to the merge base when the head is not a merge commit", async () => {
    // The merge ref alone must not be trusted when the checkout is not a merge:
    // a single-parent commit has no base branch tip to read.
    repo.git("checkout", "--detach", repo.featureSha);
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({
        GITHUB_SHA: repo.featureSha,
        GITHUB_REF: "refs/pull/1/merge",
      }),
    );
    expect(sha).toBe(repo.forkSha);
  });
});
