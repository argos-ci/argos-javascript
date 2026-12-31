import {
  describe,
  it,
  expect,
  beforeAll,
  afterEach,
  afterAll,
  vi,
} from "vitest";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import type { Context } from "./types";
import {
  getPullRequestFromHeadSha,
  getPullRequestFromPrNumber,
  getPRNumberFromMergeGroupBranch,
  getPRNumbersFromMergeGroupBranch,
  type GitHubPullRequest,
} from "./github";

const mockPullRequest: GitHubPullRequest = {
  number: 123,
  head: {
    ref: "feature-branch",
    sha: "abc123def456",
  },
  base: {
    ref: "main",
  },
};

const server = setupServer(
  http.get("https://api.github.com/repos/:owner/:repo/pulls", () => {
    return HttpResponse.json([mockPullRequest]);
  }),
  http.get("https://api.github.com/repos/:owner/:repo/pulls/:prNumber", () => {
    return HttpResponse.json(mockPullRequest);
  }),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("getPullRequestFromHeadSha", () => {
  it("should find pull request by head sha", async () => {
    const ctx: Context = {
      env: {
        GITHUB_REPOSITORY: "owner/repo",
        GITHUB_TOKEN: "token123",
      },
    };

    const result = await getPullRequestFromHeadSha(ctx, "abc123def456");
    expect(result).toEqual(mockPullRequest);
  });

  it("should return null when no pull request found", async () => {
    const ctx: Context = {
      env: {
        GITHUB_REPOSITORY: "owner/repo",
        GITHUB_TOKEN: "token123",
      },
    };

    const result = await getPullRequestFromHeadSha(ctx, "nonexistent");
    expect(result).toBeNull();
  });

  it("should return null when no token available", async () => {
    const ctx: Context = {
      env: {
        GITHUB_REPOSITORY: "owner/repo",
        DISABLE_GITHUB_TOKEN_WARNING: "true",
      },
    };

    const result = await getPullRequestFromHeadSha(ctx, "abc123def456");
    expect(result).toBeNull();
  });

  it("should throw on 500 response", async () => {
    server.use(
      http.get("https://api.github.com/repos/:owner/:repo/pulls", () => {
        return HttpResponse.json(null, { status: 500 });
      }),
    );

    const ctx: Context = {
      env: {
        GITHUB_REPOSITORY: "owner/repo",
        GITHUB_TOKEN: "token123",
      },
    };

    await expect(
      getPullRequestFromHeadSha(ctx, "abc123def456"),
    ).rejects.toThrow(/Non-OK response/);
  });
});

describe("getPullRequestFromPrNumber", () => {
  it("should fetch pull request by number", async () => {
    const ctx: Context = {
      env: {
        GITHUB_REPOSITORY: "owner/repo",
        GITHUB_TOKEN: "token123",
      },
    };

    const result = await getPullRequestFromPrNumber(ctx, 123);
    expect(result).toEqual(mockPullRequest);
  });

  it("should return null when no token available", async () => {
    const ctx: Context = {
      env: {
        GITHUB_REPOSITORY: "owner/repo",
        DISABLE_GITHUB_TOKEN_WARNING: "true",
      },
    };

    const result = await getPullRequestFromPrNumber(ctx, 123);
    expect(result).toBeNull();
  });

  it("should return null on 404 response", async () => {
    server.use(
      http.get(
        "https://api.github.com/repos/:owner/:repo/pulls/:prNumber",
        () => {
          return HttpResponse.json(null, { status: 404 });
        },
      ),
    );

    const ctx: Context = {
      env: {
        GITHUB_REPOSITORY: "owner/repo",
        GITHUB_TOKEN: "token123",
      },
    };

    const result = await getPullRequestFromPrNumber(ctx, 999);
    expect(result).toBeNull();
  });

  it("should throw on 500 response", async () => {
    server.use(
      http.get(
        "https://api.github.com/repos/:owner/:repo/pulls/:prNumber",
        () => {
          return HttpResponse.json(null, { status: 500 });
        },
      ),
    );

    const ctx: Context = {
      env: {
        GITHUB_REPOSITORY: "owner/repo",
        GITHUB_TOKEN: "token123",
      },
    };

    await expect(getPullRequestFromPrNumber(ctx, 123)).rejects.toThrow(
      /Non-OK response/,
    );
  });
});

describe("getPRNumberFromMergeGroupBranch", () => {
  it("should extract PR number from merge group branch", () => {
    const branch =
      "gh-readonly-queue/merge-queue-argos/pr-1559-0bccfee0e5c6d7b3f72d0cab06cc79fc70666e08";
    const result = getPRNumberFromMergeGroupBranch(branch);
    expect(result).toBe(1559);
  });

  it("should support a base branch containing slashes", () => {
    const result = getPRNumberFromMergeGroupBranch(
      "refs/heads/gh-readonly-queue/release/1.0/pr-1559-0bccfee0e5c6d7b3f72d0cab06cc79fc70666e08",
    );
    expect(result).toBe(1559);
  });

  it("should return null for non-merge group branch", () => {
    const result = getPRNumberFromMergeGroupBranch("feature-branch");
    expect(result).toBeNull();
  });

  it("should return null for invalid merge group format", () => {
    const result = getPRNumberFromMergeGroupBranch(
      "gh-readonly-queue/master/invalid",
    );
    expect(result).toBeNull();
  });
});

describe("getPRNumbersFromMergeGroupBranch", () => {
  const ctx: Context = {
    env: { GITHUB_REPOSITORY: "owner/repo", GITHUB_TOKEN: "token123" },
  };
  const MATCHING_REFS_URL =
    "https://api.github.com/repos/:owner/:repo/git/matching-refs/heads/gh-readonly-queue/";

  // Three groups of the same queue, then one of another queue.
  const MAIN_SHA = "74620e611ed5546e74b28cf194644449a74d4404";
  const FIRST_SHA = "dfc4fafdfe64e09fa5b700a1f2e6b8e0045b0dde";
  const SECOND_SHA = "94dd63aa6c433ab865e706715e4a1b1894f0bb60";
  const THIRD_SHA = "375ca8dd459d4d35a72ff2892ca8cb78c37c9fd7";
  const FIRST = `refs/heads/gh-readonly-queue/main/pr-22995-${MAIN_SHA}`;
  const SECOND = `refs/heads/gh-readonly-queue/main/pr-23179-${FIRST_SHA}`;
  const THIRD = `refs/heads/gh-readonly-queue/main/pr-23036-${SECOND_SHA}`;
  const OTHER =
    "refs/heads/gh-readonly-queue/next/pr-67471-32062546d514d3955939ae408ed5c3c75f2f2111";

  function mockRefs(shaByRef: Record<string, string>) {
    server.use(
      http.get(MATCHING_REFS_URL, () =>
        HttpResponse.json(
          Object.entries(shaByRef).map(([ref, sha]) => ({
            ref,
            object: { type: "commit", sha },
          })),
        ),
      ),
    );
  }

  it("should list the pull requests ahead in the queue", async () => {
    mockRefs({
      [FIRST]: FIRST_SHA,
      [THIRD]: THIRD_SHA,
      [SECOND]: SECOND_SHA,
      [OTHER]: "89722948b89b5c35bbf963721d5148384b75c712",
    });

    await expect(getPRNumbersFromMergeGroupBranch(ctx, FIRST)).resolves.toEqual(
      [22995],
    );
    await expect(getPRNumbersFromMergeGroupBranch(ctx, THIRD)).resolves.toEqual(
      [22995, 23179, 23036],
    );
  });

  it("should leave out the pull requests already merged", async () => {
    mockRefs({ [SECOND]: SECOND_SHA, [THIRD]: THIRD_SHA });

    await expect(getPRNumbersFromMergeGroupBranch(ctx, THIRD)).resolves.toEqual(
      [23179, 23036],
    );
  });

  it("should fall back to the pull request of the branch when GitHub refuses the request", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    server.use(
      http.get(MATCHING_REFS_URL, () =>
        HttpResponse.json(null, { status: 403 }),
      ),
    );

    await expect(getPRNumbersFromMergeGroupBranch(ctx, THIRD)).resolves.toEqual(
      [23036],
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("#23036"));
    warn.mockRestore();
  });
});
