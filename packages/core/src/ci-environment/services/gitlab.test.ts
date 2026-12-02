import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Context } from "../types";
import service from "./gitlab";
import {
  createMergeCommitFixture,
  type MergeCommitFixture,
} from "./merge-commit-fixture";

describe("#config", () => {
  const sourceSha = "1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b";
  const mergeSha = "9f8e7d6c5b4a39281706f5e4d3c2b1a098765432";

  function getConfig(env: Record<string, string>) {
    return service.config({
      env: {
        GITLAB_CI: "true",
        CI_PROJECT_PATH: "acme/web",
        CI_PIPELINE_ID: "1234",
        ...env,
      },
    });
  }

  it("sends no merge request in a branch pipeline", async () => {
    const config = await getConfig({
      CI_COMMIT_SHA: sourceSha,
      CI_COMMIT_REF_NAME: "feature",
      // Set when the branch has an open merge request, but not a merge request
      // pipeline: the build is not attached to it.
      CI_OPEN_MERGE_REQUESTS: "acme/web!12",
    });
    expect(config).toMatchObject({
      commit: sourceSha,
      branch: "feature",
      prNumber: null,
      prHeadCommit: null,
      prBaseBranch: null,
      nonce: "1234",
    });
  });

  it("sends the merge request in a merge request pipeline", async () => {
    const config = await getConfig({
      CI_MERGE_REQUEST_EVENT_TYPE: "detached",
      CI_COMMIT_SHA: sourceSha,
      CI_COMMIT_REF_NAME: "feature",
      CI_MERGE_REQUEST_IID: "12",
      CI_MERGE_REQUEST_TARGET_BRANCH_NAME: "release/2.0",
    });
    expect(config).toMatchObject({
      commit: sourceSha,
      branch: "feature",
      prNumber: 12,
      prHeadCommit: null,
      prBaseBranch: "release/2.0",
    });
  });

  it("keeps the merge commit in a merged results pipeline", async () => {
    const config = await getConfig({
      CI_MERGE_REQUEST_EVENT_TYPE: "merged_result",
      CI_COMMIT_SHA: mergeSha,
      CI_COMMIT_REF_NAME: "feature",
      CI_MERGE_REQUEST_IID: "12",
      CI_MERGE_REQUEST_SOURCE_BRANCH_SHA: sourceSha,
      CI_MERGE_REQUEST_TARGET_BRANCH_NAME: "main",
    });
    expect(config).toMatchObject({
      commit: mergeSha,
      branch: "feature",
      prNumber: 12,
      prHeadCommit: null,
      prBaseBranch: "main",
    });
  });
});

describe("#getMergeBaseCommitSha", () => {
  let repo: MergeCommitFixture;

  function createContext(env: Record<string, string>): Context {
    return {
      env: {
        CI_MERGE_REQUEST_EVENT_TYPE: "merged_result",
        CI_MERGE_REQUEST_SOURCE_BRANCH_SHA: repo.featureSha,
        CI_MERGE_REQUEST_TARGET_BRANCH_NAME: "main",
        CI_COMMIT_SHA: repo.mergeSha,
        ...env,
      },
    };
  }

  beforeEach(() => {
    // The merge commit GitLab checks out in a merged results pipeline.
    repo = createMergeCommitFixture();
  });

  afterEach(() => {
    repo.cleanup();
  });

  it("returns the target branch head merged into the merge commit", async () => {
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({}),
    );
    expect(sha).toBe(repo.mainSha);
  });

  it("falls back to the merge base in a merge request pipeline", async () => {
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({ CI_MERGE_REQUEST_EVENT_TYPE: "detached" }),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("falls back to the merge base in a merge train", async () => {
    // The first parent of a merge train commit can be the merge request ahead
    // in the train, whose changes are not on the target branch yet.
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({ CI_MERGE_REQUEST_EVENT_TYPE: "merge_train" }),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("falls back to the merge base when the base is not the target branch", async () => {
    // A build with a "referenceBranch" overriding the target branch.
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({ CI_MERGE_REQUEST_TARGET_BRANCH_NAME: "release" }),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("falls back to the merge base when the merge commit is not checked out", async () => {
    // A job checking out the source branch head instead of the merge commit.
    repo.git("checkout", "--detach", repo.featureSha);
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({}),
    );
    expect(sha).toBe(repo.forkSha);
  });

  it("falls back to the merge base when the source branch head is not merged", async () => {
    // A merge commit whose second parent is not the merge request source head
    // is not the one GitLab created for the pipeline.
    const sha = await service.getMergeBaseCommitSha(
      { base: "main", head: "feature" },
      createContext({ CI_MERGE_REQUEST_SOURCE_BRANCH_SHA: repo.forkSha }),
    );
    expect(sha).toBe(repo.forkSha);
  });
});
