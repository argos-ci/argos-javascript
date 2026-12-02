import {
  getMergeBaseCommitSha as getGitMergeBaseCommitSha,
  getMergeCommitBaseSha,
  listAncestorCommits,
} from "../git";
import type { Context, Service } from "../types";
import { debug } from "../../debug";

function getRepository(context: Context): string | null {
  const { env } = context;

  // Merge request from a fork
  if (env.CI_MERGE_REQUEST_PROJECT_PATH) {
    return env.CI_MERGE_REQUEST_PROJECT_PATH;
  }

  return getOriginalRepository(context);
}

function getOriginalRepository(context: Context): string | null {
  const { env } = context;
  return env.CI_PROJECT_PATH || null;
}

/**
 * Get the commit of the target branch that GitLab merged the source branch
 * into to run a merged results pipeline: the first parent of the merge commit
 * it runs on (see `getMergeCommitBaseSha`).
 *
 * Returns `null` when the build does not run on such a merge commit, in which
 * case the merge base is used: another pipeline, a merge train (its first
 * parent can be the merge request ahead in the train, not the target branch),
 * a job that checked out something else, a base overridden to another branch,
 * or a commit whose parents can't be read.
 */
async function getMergedResultBaseCommitSha(
  input: { base: string },
  ctx: Context,
): Promise<string | null> {
  const { env } = ctx;

  if (env.CI_MERGE_REQUEST_EVENT_TYPE !== "merged_result") {
    return null;
  }

  // The base used to find the baseline is not the branch the merge commit was
  // created from, so its head tells nothing about the build content.
  if (input.base !== env.CI_MERGE_REQUEST_TARGET_BRANCH_NAME) {
    debug(
      `Base "${input.base}" is not the merge request target branch, ignoring the merge commit`,
    );
    return null;
  }

  const sha = env.CI_COMMIT_SHA;
  const sourceSha = env.CI_MERGE_REQUEST_SOURCE_BRANCH_SHA;
  if (!sha || !sourceSha) {
    return null;
  }

  return getMergeCommitBaseSha({ sha, pullRequestHead: sourceSha });
}

/**
 * Get the commit to compare the build against: the target branch head merged
 * into the merge commit when the build runs on a merged results pipeline, else
 * the merge base of the branch and its base branch.
 */
async function getMergeBaseCommitSha(
  input: { base: string; head: string },
  ctx: Context,
): Promise<string | null> {
  const mergedResultBase = await getMergedResultBaseCommitSha(input, ctx);
  if (mergedResultBase) {
    debug("Found base commit from the merge commit", mergedResultBase);
    return mergedResultBase;
  }
  return getGitMergeBaseCommitSha(input);
}

const service: Service = {
  name: "GitLab",
  key: "gitlab",
  detect: ({ env }) => env.GITLAB_CI === "true",
  config: (context) => {
    const { env } = context;
    return {
      commit: env.CI_COMMIT_SHA || null,
      branch: env.CI_COMMIT_REF_NAME || null,
      repository: getRepository(context),
      originalRepository: getOriginalRepository(context),
      jobId: null,
      runId: null,
      runAttempt: null,
      // Set in merge request pipelines only, not in the branch pipeline of a
      // branch with an open merge request.
      prNumber: /^\d+$/.test(env.CI_MERGE_REQUEST_IID ?? "")
        ? Number(env.CI_MERGE_REQUEST_IID)
        : null,
      // Not `CI_MERGE_REQUEST_SOURCE_BRANCH_SHA`: the "Pipelines must succeed"
      // check reads the pipeline of the merge commit a merged results pipeline
      // runs on, and GitLab attaches a status to the pipeline of its commit.
      prHeadCommit: null,
      prBaseBranch: env.CI_MERGE_REQUEST_TARGET_BRANCH_NAME || null,
      nonce: env.CI_PIPELINE_ID || null,
    };
  },
  getMergeBaseCommitSha,
  listAncestorCommits,
};

export default service;
