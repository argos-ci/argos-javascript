import type { Context } from "./types";
import { debug } from "../debug";

export type GitHubPullRequest = {
  number: number;
  head: {
    ref: string;
    sha: string;
  };
  base: {
    ref: string;
  };
};

/**
 * Get the full repository name (account/repo) from environment variable.
 */
export function getGitHubRepository(ctx: Context): string | null {
  return ctx.env.GITHUB_REPOSITORY || null;
}

/**
 * Get the full repository name (account/repo) from environment variable or throws.
 */
function assertGitHubRepository(ctx: Context): string {
  const repo = getGitHubRepository(ctx);
  if (!repo) {
    throw new Error("GITHUB_REPOSITORY is missing");
  }
  return repo;
}

/**
 * Get a GitHub token from environment variables.
 */
function getGitHubToken({ env }: Context): string | null {
  if (!env.GITHUB_TOKEN) {
    // For security reasons, people don't want to expose their GITHUB_TOKEN
    // That's why we allow to disable this warning.
    if (!env.DISABLE_GITHUB_TOKEN_WARNING) {
      console.log(
        `
Argos couldn’t find a relevant pull request in the current environment.
To resolve this, Argos requires a GITHUB_TOKEN to fetch the pull request associated with the head SHA. Please ensure the following environment variable is added:

GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}

For more details, check out the documentation: Read more at https://argos-ci.com/docs/learn/how-to-guides/ci-pipelines/run-on-preview-deployments

If you want to disable this warning, you can set the following environment variable:

DISABLE_GITHUB_TOKEN_WARNING: true
`.trim(),
      );
    }
    return null;
  }

  return env.GITHUB_TOKEN;
}

/**
 * Fetch GitHub API.
 */
async function fetchGitHubAPI(
  ctx: Context,
  url: URL | string,
): Promise<Response | null> {
  const githubToken = getGitHubToken(ctx);
  if (!githubToken) {
    return null;
  }
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${githubToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    signal: AbortSignal.timeout(10_000),
  });
  return response;
}

const GITHUB_API_BASE_URL = "https://api.github.com";

/**
 * Get a pull request from a head sha.
 * Fetch the last 30 pull requests sorted by updated date
 * then try to find the one that matches the head sha.
 * If no pull request is found, return null.
 */
export async function getPullRequestFromHeadSha(
  ctx: Context,
  sha: string,
): Promise<GitHubPullRequest | null> {
  debug(`Fetching pull request details from head sha: ${sha}`);
  const githubRepository = assertGitHubRepository(ctx);
  const url = new URL(`/repos/${githubRepository}/pulls`, GITHUB_API_BASE_URL);
  url.search = new URLSearchParams({
    state: "open",
    sort: "updated",
    per_page: "30",
    page: "1",
  }).toString();
  const response = await fetchGitHubAPI(ctx, url);
  if (!response) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      `Non-OK response (status: ${response.status}) while fetching pull request details from head sha (${sha})`,
    );
  }
  const result: GitHubPullRequest[] = await response.json();
  if (result.length === 0) {
    debug("No results, no pull request found");
    return null;
  }
  const matchingPr = result.find((pr) => pr.head.sha === sha);
  if (matchingPr) {
    debug("Pull request found", matchingPr);
    return matchingPr;
  }
  debug("No matching pull request found");
  return null;
}

/**
 * Get a pull request from a PR number.
 */
export async function getPullRequestFromPrNumber(
  ctx: Context,
  prNumber: number,
): Promise<GitHubPullRequest | null> {
  debug(`Fetching pull request #${prNumber}`);
  const githubRepository = assertGitHubRepository(ctx);
  const response = await fetchGitHubAPI(
    ctx,
    new URL(
      `/repos/${githubRepository}/pulls/${prNumber}`,
      GITHUB_API_BASE_URL,
    ),
  );
  if (!response) {
    return null;
  }
  if (response.status === 404) {
    debug(
      "No pull request found, pr detection from branch was probably a mistake",
    );
    return null;
  }
  if (!response.ok) {
    throw new Error(
      `Non-OK response (status: ${response.status}) while fetching pull request #${prNumber}`,
    );
  }
  const result: GitHubPullRequest = await response.json();
  return result;
}

/**
 * A merge group, as described by the name of its branch.
 * Example: gh-readonly-queue/master/pr-1529-c1c25caabaade7a8ddc1178c449b872b5d3e51a4
 */
type MergeGroup = {
  /** The pull request that the group adds to the queue. */
  prNumber: number;
  /**
   * The commit the group is built on: the head of the group ahead in the queue,
   * or the tip of the base branch for the first one.
   */
  baseSha: string;
};

/**
 * Parse the branch (or the ref) of a merge group.
 */
function parseMergeGroupBranch(branch: string): MergeGroup | null {
  // The base branch can contain slashes.
  const match = /(?:^|\/)gh-readonly-queue\/.+\/pr-(\d+)-([0-9a-f]+)$/.exec(
    branch,
  );
  if (!match?.[1] || !match[2]) {
    return null;
  }
  return { prNumber: Number(match[1]), baseSha: match[2] };
}

/**
 * Get the PR number from a merge group branch.
 */
export function getPRNumberFromMergeGroupBranch(branch: string): number | null {
  return parseMergeGroupBranch(branch)?.prNumber ?? null;
}

/**
 * Fetch the merge groups in the queue, by the SHA of their head.
 */
async function fetchMergeGroups(
  ctx: Context,
): Promise<Map<string, MergeGroup>> {
  const githubRepository = assertGitHubRepository(ctx);
  const response = await fetchGitHubAPI(
    ctx,
    new URL(
      `/repos/${githubRepository}/git/matching-refs/heads/gh-readonly-queue/`,
      GITHUB_API_BASE_URL,
    ),
  );
  if (!response?.ok) {
    throw new Error(
      `Non-OK response (status: ${response?.status}) while fetching merge groups`,
    );
  }
  const refs: { ref: string; object: { sha: string } }[] =
    await response.json();
  return new Map(
    refs.flatMap(({ ref, object }) => {
      const group = parseMergeGroupBranch(ref);
      // A group built on its own head would be followed forever.
      return group && group.baseSha !== object.sha ? [[object.sha, group]] : [];
    }),
  );
}

/**
 * Get the numbers of the pull requests tested by a merge group, in the order of
 * the queue.
 *
 * GitHub only names the last one. The group also contains the pull requests
 * ahead in the queue, found by following the groups it is built on. The ones
 * already merged have no group anymore: they are part of the base branch.
 */
export async function getPRNumbersFromMergeGroupBranch(
  ctx: Context,
  branch: string,
): Promise<number[]> {
  const group = parseMergeGroupBranch(branch);
  if (!group) {
    return [];
  }

  const prNumbers = [group.prNumber];
  // Fetching the pull request already warns about the missing token.
  if (!ctx.env.GITHUB_TOKEN) {
    return prNumbers;
  }

  try {
    const groups = await fetchMergeGroups(ctx);
    let groupAhead = groups.get(group.baseSha);
    while (groupAhead) {
      prNumbers.unshift(groupAhead.prNumber);
      groupAhead = groups.get(groupAhead.baseSha);
    }
    debug(`Pull requests found in the merge group: ${prNumbers.join(", ")}`);
  } catch (error) {
    // A build that misses some approved changes is better than no build at all.
    console.warn(
      `Argos failed to find the pull requests ahead of #${group.prNumber} in the merge queue. The changes approved on them may show up in this build. Check that GITHUB_TOKEN has the "contents: read" permission.`,
    );
    debug("Fetching merge groups failed", error);
  }
  return prNumbers;
}
