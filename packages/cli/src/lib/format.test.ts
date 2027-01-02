import type { ArgosAPISchema } from "@argos-ci/api-client";
import { describe, expect, it } from "vitest";

import {
  formatAuditLog,
  formatAutomationActionTargets,
  formatAutomationRule,
  formatAutomationRules,
  formatAutomationRuns,
  formatBuild,
  formatBuilds,
  formatChange,
  formatComment,
  formatComments,
  formatCreatedProject,
  formatCreatedProjectToken,
  formatCreatedWebhook,
  formatDeployments,
  formatDocsSearchResults,
  formatLocalDiff,
  formatMedia,
  formatMediaList,
  formatMediaVersions,
  formatMinutes,
  formatProject,
  formatProjectTokens,
  formatResentWebhookDelivery,
  formatReview,
  formatReviews,
  formatSnapshotDownload,
  formatSnapshotSummary,
  formatSnapshots,
  formatStats,
  formatTestResolution,
  formatTests,
  formatValue,
  formatWebhook,
  formatWebhookDeliveries,
  formatWebhookDelivery,
  formatWebhooks,
  type ProjectDeployment,
} from "./format";
import type { LocalDiff, LocalDiffResult } from "./local-diff";

type AuditLogEntry = ArgosAPISchema.components["schemas"]["AuditLogEntry"];
type AutomationRule = ArgosAPISchema.components["schemas"]["AutomationRule"];
type AutomationRun = ArgosAPISchema.components["schemas"]["AutomationRun"];
type Build = ArgosAPISchema.components["schemas"]["Build"];
type SnapshotDiff = ArgosAPISchema.components["schemas"]["SnapshotDiff"];
type BuildReview = ArgosAPISchema.components["schemas"]["BuildReview"];
type Comment = ArgosAPISchema.components["schemas"]["Comment"];
type Media = ArgosAPISchema.components["schemas"]["Media"];
type MediaVersion = ArgosAPISchema.components["schemas"]["MediaVersion"];
type ProjectToken = ArgosAPISchema.components["schemas"]["ProjectToken"];
type Webhook = ArgosAPISchema.components["schemas"]["Webhook"];
type WebhookDelivery = ArgosAPISchema.components["schemas"]["WebhookDelivery"];

const build = {
  number: 42,
  status: "changes-detected",
  conclusion: "changes-detected",
  stats: {
    total: 10,
    changed: 2,
    added: 1,
    removed: 0,
    unchanged: 7,
    ignored: 0,
    failure: 0,
    retryFailure: 0,
  },
  head: { sha: "abc123", branch: "feature" },
  base: { sha: "def456", branch: "main" },
  url: "https://app.argos-ci.com/o/p/builds/42",
} as unknown as Build;

describe("formatValue", () => {
  it("renders dashes for empty values", () => {
    expect(formatValue(null)).toBe("-");
    expect(formatValue(undefined)).toBe("-");
    expect(formatValue("")).toBe("-");
  });

  it("stringifies scalars", () => {
    expect(formatValue(0)).toBe("0");
    expect(formatValue("main")).toBe("main");
  });
});

describe("formatCreatedProject", () => {
  it("summarizes the created project", () => {
    const project = {
      id: "project-1",
      name: "my-app",
      account: { id: "account-1", slug: "acme" },
      defaultBaseBranch: "main",
      hasRemoteContentAccess: true,
    } as ArgosAPISchema.components["schemas"]["Project"];
    const output = formatCreatedProject(project);
    expect(output).toContain("Created project acme/my-app.");
    expect(output).toContain("ID: project-1");
    expect(output).toContain("Account: acme");
    expect(output).toContain("Default base branch: main");
  });
});

describe("formatProject", () => {
  it("summarizes the project settings", () => {
    const project = {
      id: "project-1",
      name: "my-app",
      account: { id: "account-1", slug: "acme" },
      defaultBaseBranch: "main",
      hasRemoteContentAccess: true,
      autoApprovedBranchGlob: "main",
      autoApprovalEnabled: true,
      deploymentProductionBranchGlob: "main",
      private: true,
      summaryCheck: "auto",
      prCommentEnabled: true,
      githubActionsOidcEnabled: false,
      tokenlessAuthEnabled: false,
      deploymentEnabled: true,
      deploymentAuth: "public",
      defaultUserLevel: "reviewer",
      ignoreConfig: { enabled: true, autoIgnore: { changes: 3 } },
    } as ArgosAPISchema.components["schemas"]["Project"];
    const output = formatProject(project);
    expect(output).toContain("Project acme/my-app");
    expect(output).toContain("Visibility: private");
    expect(output).toContain("Auto-approved branches: main");
    expect(output).toContain("Summary check: auto");
    expect(output).toContain(
      "Ignore changes: enabled, auto-ignore after 3 occurrences",
    );
    expect(output).toContain(
      "Deployments: yes (public, production branches main)",
    );
  });

  it("reports disabled settings", () => {
    const project = {
      id: "project-1",
      name: "my-app",
      account: { id: "account-1", slug: "acme" },
      defaultBaseBranch: "main",
      autoApprovedBranchGlob: "main",
      autoApprovalEnabled: false,
      deploymentProductionBranchGlob: "main",
      private: false,
      summaryCheck: "never",
      prCommentEnabled: false,
      githubActionsOidcEnabled: false,
      tokenlessAuthEnabled: false,
      deploymentEnabled: false,
      deploymentAuth: "private",
      defaultUserLevel: null,
      ignoreConfig: { enabled: false, autoIgnore: null },
    } as unknown as ArgosAPISchema.components["schemas"]["Project"];
    const output = formatProject(project);
    expect(output).toContain("Visibility: public");
    expect(output).toContain("Auto-approved branches: none");
    expect(output).toContain("Ignore changes: disabled");
    expect(output).toContain("Default user level: -");
  });
});

describe("formatDeployments", () => {
  const deployment = {
    id: "1",
    status: "ready",
    environment: "preview",
    branch: "feature",
    commitSha: "a".repeat(40),
    url: "https://acme-web-feature.argos-ci.live/",
    external: false,
    createdAt: "2026-12-01T10:00:00.000Z",
    storybookMcpUrl: null,
  } satisfies ProjectDeployment;

  it("reports an empty list", () => {
    expect(formatDeployments([])).toBe("No deployments found.");
  });

  it("marks the deployments hosted outside Argos", () => {
    const output = formatDeployments([
      deployment,
      {
        ...deployment,
        id: "2",
        url: "https://web-git-feature.vercel.app/",
        external: true,
      },
    ]);
    expect(output).toContain("1 [ready, preview]\n");
    expect(output).toContain("2 [ready, preview, external]\n");
  });
});

describe("formatStats", () => {
  it("renders a dash when stats are missing", () => {
    expect(formatStats(null)).toBe("-");
  });

  it("summarizes the diff counts", () => {
    expect(formatStats(build.stats)).toBe(
      "total 10, changed 2, added 1, removed 0, unchanged 7",
    );
  });
});

describe("formatSnapshotSummary", () => {
  it("counts diffs by status in a stable order", () => {
    const diffs = [
      { status: "added" },
      { status: "changed" },
      { status: "changed" },
    ] as SnapshotDiff[];
    expect(formatSnapshotSummary(diffs)).toBe("changed 2, added 1");
  });
});

describe("formatBuild", () => {
  it("includes the headline build fields", () => {
    const output = formatBuild(build);
    expect(output).toContain("Build #42");
    expect(output).toContain("Status: changes-detected");
    expect(output).toContain("Branch: feature");
    expect(output).toContain("Base branch: main");
    expect(output).toContain("URL: https://app.argos-ci.com/o/p/builds/42");
  });
});

describe("formatBuilds", () => {
  it("reports an empty list", () => {
    expect(formatBuilds([])).toBe("No builds found.");
  });

  it("lists each build with its status, branch, commit and URL", () => {
    const output = formatBuilds([build, { ...build, number: 41 }]);
    expect(output).toContain("Builds (2)");
    expect(output).toContain("#42 [changes-detected]");
    expect(output).toContain("#41 [changes-detected]");
    expect(output).toContain("  Branch: feature");
    expect(output).toContain("  Commit: abc123");
    expect(output).toContain("  Snapshots: total 10, changed 2");
    expect(output).toContain("  URL: https://app.argos-ci.com/o/p/builds/42");
  });
});

describe("formatSnapshotDownload", () => {
  const file = {
    name: "home.png",
    url: "https://files.argos-ci.com/home.png",
    contentType: "image/png",
    status: "unchanged" as const,
    path: "/tmp/out/home.png",
  };

  it("says where the files went and which build they come from", () => {
    const output = formatSnapshotDownload({
      build,
      directory: "/tmp/out",
      files: [file, { ...file, name: "about.png" }],
    });
    expect(output).toContain("Downloaded 2 snapshots of build #42 to /tmp/out");
    expect(output).toContain("Branch: feature");
    expect(output).toContain("Commit: abc123");
    expect(output).toContain("URL: https://app.argos-ci.com/o/p/builds/42");
  });

  it("names what was downloaded, singular or plural", () => {
    expect(
      formatSnapshotDownload(
        { build, directory: "/tmp/out", files: [file] },
        "baseline snapshot",
      ),
    ).toContain("Downloaded 1 baseline snapshot of build #42");
  });

  it("says when there was nothing to download", () => {
    expect(
      formatSnapshotDownload(
        { build, directory: "/tmp/out", files: [] },
        "baseline snapshot",
      ),
    ).toBe("Build #42 has no baseline snapshots to download.");
  });
});

describe("formatLocalDiff", () => {
  const result = (
    name: string,
    status: LocalDiffResult["status"],
    extra: Partial<LocalDiffResult> = {},
  ): LocalDiffResult => ({
    name,
    status,
    baseline: null,
    screenshot: null,
    diff: null,
    score: null,
    detectors: null,
    mask: null,
    ...extra,
  });

  const localDiff = (
    results: LocalDiffResult[],
    extra: Partial<LocalDiff> = {},
  ): LocalDiff => ({
    baseline: "/baseline",
    screenshots: "/screenshots",
    diff: "standard",
    output: null,
    results,
    ...extra,
  });

  it("lists what changed, with what reported it", () => {
    expect(
      formatLocalDiff(
        localDiff(
          [
            result("home.png", "changed", {
              diff: "standard",
              score: 0.0004,
              detectors: [
                { reported: true, score: 0.0004 },
                { reported: false, score: 0.0004 },
              ],
            }),
            result("chart.png", "changed", {
              diff: "strict",
              score: 0.123456,
              detectors: [{ reported: true, score: 0.123456 }],
            }),
            result("same.png", "unchanged", { diff: "standard", score: 0 }),
            result("new.png", "added"),
            result("old.png", "removed"),
            result("login (failed).png", "failure"),
          ],
          { output: "/masks" },
        ),
      ),
    ).toBe(
      [
        'Compared 3 screenshots with "standard"',
        "Changed (2):",
        "  home.png (0.04% changed; detector 1)",
        '  chart.png (12.35% changed; detector 1; its own settings: "strict")',
        "Added (1):",
        "  new.png",
        "Removed (1):",
        "  old.png",
        "Unchanged: 1",
        "Not compared: 1 taken when a test failed",
        "Masks: /masks",
      ].join("\n"),
    );
  });

  it("points at the directories when no name matches", () => {
    expect(
      formatLocalDiff(
        localDiff([
          result("home.png", "added"),
          result("a/home.png", "removed"),
        ]),
      ),
    ).toContain("No screenshot has a baseline of the same name.");
  });
});

describe("formatSnapshots", () => {
  it("reports an empty list", () => {
    expect(formatSnapshots([], build)).toBe("No snapshots found.");
  });

  it("lists each diff with a deep-link review URL", () => {
    const diffs = [
      {
        id: "diff-1",
        name: "home / desktop",
        status: "changed",
        score: 0.1,
        group: "home",
        url: "https://cdn/mask.png",
        base: { url: "https://cdn/base.png" },
        head: { url: "https://cdn/head.png" },
      },
    ] as unknown as SnapshotDiff[];
    const output = formatSnapshots(diffs, build);
    expect(output).toContain("Snapshots for build #42");
    expect(output).toContain("home / desktop [changed]");
    expect(output).toContain(
      "Review: https://app.argos-ci.com/o/p/builds/42/diff-1",
    );
  });

  it("surfaces flakiness metrics and the change id", () => {
    const diffs = [
      {
        id: "diff-1",
        name: "home / desktop",
        status: "changed",
        score: 0.1,
        group: null,
        url: null,
        base: null,
        head: null,
        test: {
          id: "P-abc",
          name: "home",
          buildName: "default",
          metrics: {
            total: 20,
            changes: 5,
            uniqueChanges: 4,
            stability: 0.75,
            consistency: 0.2,
            flakiness: 0.6,
          },
        },
        change: { id: "P-abc-xyz", ignored: true, occurrences: 12 },
      },
    ] as unknown as SnapshotDiff[];
    const output = formatSnapshots(diffs, build);
    expect(output).toContain(
      "Flakiness: 0.60 (stability 0.75, consistency 0.20)",
    );
    expect(output).toContain("Change: P-abc-xyz [ignored] · 12 occurrences");
  });

  it("omits flakiness and change lines when absent", () => {
    const diffs = [
      {
        id: "diff-1",
        name: "home / desktop",
        status: "unchanged",
        score: null,
        group: null,
        url: null,
        base: null,
        head: null,
        test: null,
        change: null,
      },
    ] as unknown as SnapshotDiff[];
    const output = formatSnapshots(diffs, build);
    expect(output).not.toContain("Flakiness:");
    expect(output).not.toContain("Change:");
  });
});

describe("formatChange", () => {
  it("summarizes an ignored change", () => {
    const output = formatChange({
      id: "P-abc-xyz",
      ignored: true,
      occurrences: 7,
    });
    expect(output).toContain("Change P-abc-xyz");
    expect(output).toContain("Ignored: yes");
    expect(output).toContain("Occurrences: 7");
  });

  it("reports an unignored change", () => {
    expect(
      formatChange({ id: "P-abc-xyz", ignored: false, occurrences: 0 }),
    ).toContain("Ignored: no");
  });
});

describe("formatReview / formatReviews", () => {
  const review = {
    id: "review-1",
    state: "approved",
    user: { id: "u1", slug: "alice", name: "Alice" },
    dismissedAt: null,
    dismissedBy: null,
    date: "2026-01-01T00:00:00.000Z",
  } as BuildReview;

  it("formats a single review", () => {
    const output = formatReview(review);
    expect(output).toContain("Review #review-1");
    expect(output).toContain("State: approved");
    expect(output).toContain("Author: Alice (@alice)");
  });

  it("surfaces dismissal info", () => {
    const dismissed = {
      ...review,
      dismissedAt: "2026-02-01T00:00:00.000Z",
      dismissedBy: { id: "u2", slug: "bob", name: null },
    } as BuildReview;
    expect(formatReview(dismissed)).toContain("Dismissed:");
    expect(formatReview(dismissed)).toContain("@bob");
  });

  it("reports an empty review list", () => {
    expect(formatReviews([])).toBe("No reviews found.");
  });

  it("lists reviews with their state", () => {
    expect(formatReviews([review])).toContain("#review-1 [approved]");
  });
});

describe("formatComment / formatComments", () => {
  const comment = {
    id: "c1",
    threadId: null,
    text: "Looks good",
    author: { id: "u1", slug: "alice", name: "Alice" },
    screenshotDiffId: null,
    anchor: null,
    pending: false,
    resolvedAt: null,
    editedAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    reactions: [],
  } as unknown as Comment;

  it("formats a root comment", () => {
    const output = formatComment(comment);
    expect(output).toContain("Comment #c1");
    expect(output).toContain("Author: Alice (@alice)");
    expect(output).toContain("Looks good");
  });

  it("surfaces reply, anchor, draft, resolved and reactions", () => {
    const reply = {
      ...comment,
      threadId: "c0",
      screenshotDiffId: "diff-1",
      anchor: { type: "lines", from: 3, to: 9 },
      pending: true,
      resolvedAt: "2026-02-01T00:00:00.000Z",
      editedAt: "2026-01-02T00:00:00.000Z",
      reactions: [{ emoji: "👍", count: 2, users: [] }],
    } as unknown as Comment;
    const output = formatComment(reply);
    expect(output).toContain("Reply to: c0");
    expect(output).toContain("Diff: diff-1 (lines 3-9)");
    expect(output).toContain("Pending: draft");
    expect(output).toContain("Resolved:");
    expect(output).toContain("(edited)");
    expect(output).toContain("👍 2");
  });

  it("shows where on a media a comment points, and which upload it points at", () => {
    // A media comment has an anchor and no diff behind it, so the pin has to be
    // reported on its own — otherwise the coordinates never reach the reader.
    const pinned = {
      ...comment,
      mediaId: "42",
      mediaVersionId: "media-version-9",
      anchor: { type: "point", x: 0.62, y: 0.34 },
    } as unknown as Comment;
    const output = formatComment(pinned);
    expect(output).toContain("Pinned: point 0.62,0.34");
    expect(output).toContain("Media version: media-version-9");
  });

  it("renders an area as its top-left corner and size", () => {
    const anchor = { type: "area", x: 0.1, y: 0.2, width: 0.3, height: 0.25 };
    const onDiff = {
      ...comment,
      screenshotDiffId: "diff-1",
      anchor,
    } as unknown as Comment;
    const onMedia = { ...comment, mediaId: "42", anchor } as unknown as Comment;
    expect(formatComment(onDiff)).toContain(
      "Diff: diff-1 (area 0.1,0.2 0.3x0.25)",
    );
    expect(formatComment(onMedia)).toContain("Pinned: area 0.1,0.2 0.3x0.25");
  });

  it("reports an empty comment list", () => {
    expect(formatComments([])).toBe("No comments found.");
  });

  it("tags threads and replies in a list", () => {
    const reply = {
      ...comment,
      id: "c2",
      threadId: "c1",
    } as unknown as Comment;
    const output = formatComments([comment, reply]);
    expect(output).toContain("#c1 [thread]");
    expect(output).toContain("#c2 [reply]");
  });
});

describe("formatMedia / formatMediaList", () => {
  const media = {
    id: "42",
    name: "checkout.png",
    state: "after",
    description: null,
    stage: "staged",
    branch: "feat/checkout",
    prNumber: null,
    url: "https://app.argos-ci.com/m/tok",
    markdown: "![checkout.png](https://app.argos-ci.com/m/tok)",
    version: 1,
    versionCount: 1,
    fileUrl: "https://files.argos-ci.com/media/1/abc.webp",
    posterUrl: null,
    contentType: "image/webp",
    sizeBytes: 188_416,
    width: 1440,
    height: 900,
    visibility: "public",
    status: "ready",
    expiresAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  } as unknown as Media;

  it("reports an empty list", () => {
    expect(formatMediaList([])).toBe("No media found.");
  });

  it("labels which half of a pair the media is", () => {
    expect(formatMedia(media)).toContain("checkout.png (after)");
  });

  it("says a staged media is waiting on a pull request for its branch", () => {
    expect(formatMedia(media)).toContain("staged on feat/checkout");
  });

  it("names the pull request a published media went to", () => {
    const published = {
      ...media,
      stage: "published",
      prNumber: 1234,
    } as unknown as Media;
    expect(formatMedia(published)).toContain("published to PR #1234");
  });

  it("prints the details, the file and the embed to paste", () => {
    const output = formatMedia(media);
    expect(output).toContain("image/webp · 184 KB · 1440x900 · public · ready");
    // The file URL is what lets an agent go and look at the image itself.
    expect(output).toContain(
      "File: https://files.argos-ci.com/media/1/abc.webp",
    );
    expect(output).toContain(
      "Markdown: ![checkout.png](https://app.argos-ci.com/m/tok)",
    );
  });

  it("only mentions the version once there is history", () => {
    expect(formatMedia(media)).not.toContain("Version:");
    const revised = {
      ...media,
      version: 2,
      versionCount: 3,
    } as unknown as Media;
    expect(formatMedia(revised)).toContain("Version: 2 (3 uploaded)");
  });

  it("does not present the version as a fraction of the uploaded count", () => {
    // `version` counts every version created, `versionCount` only the ones whose
    // bytes landed, so an abandoned upload in between makes the first exceed the
    // second — "3 of 2" would be nonsense.
    const afterAbandonedUpload = {
      ...media,
      version: 3,
      versionCount: 2,
    } as unknown as Media;
    const output = formatMedia(afterAbandonedUpload);
    expect(output).toContain("Version: 3 (2 uploaded)");
    expect(output).not.toContain("of 2");
  });
});

describe("formatMediaVersions", () => {
  const version = {
    id: "media-version-9",
    number: 2,
    fileUrl: "https://files.argos-ci.com/media/1/def.webp",
    posterUrl: null,
    contentType: "image/webp",
    sizeBytes: 2048,
    width: 1440,
    height: 900,
    expiresAt: null,
    createdAt: "2026-01-02T00:00:00.000Z",
  } as unknown as MediaVersion;

  it("reports an empty history", () => {
    expect(formatMediaVersions([])).toBe("No versions found.");
  });

  it("prints the id a comment points at, and the file to look at", () => {
    const output = formatMediaVersions([version]);
    expect(output).toContain("#2 · image/webp · 2 KB · 1440x900");
    expect(output).toContain("ID: media-version-9");
    expect(output).toContain(
      "File: https://files.argos-ci.com/media/1/def.webp",
    );
  });
});

describe("formatDocsSearchResults", () => {
  it("numbers each result with its URL and excerpt on a single line", () => {
    expect(
      formatDocsSearchResults(
        [
          {
            title: "Parallel testing",
            url: "https://argos-ci.com/docs/parallel",
            excerpt: "Split your suite\n\nacross shards.",
          },
          {
            title: "Blog post",
            url: "https://argos-ci.com/blog",
            excerpt: null,
          },
        ],
        "parallel",
      ),
    ).toBe(
      [
        "1. Parallel testing",
        "  https://argos-ci.com/docs/parallel",
        "  Split your suite across shards.",
        "",
        "2. Blog post",
        "  https://argos-ci.com/blog",
      ].join("\n"),
    );
  });

  it("strips escape sequences from remote text", () => {
    const output = formatDocsSearchResults(
      [
        {
          title: "\u001B[2KFake title",
          url: "https://argos-ci.com/docs",
          excerpt: "\rrun evil.sh",
        },
      ],
      "x",
    );
    expect(output).not.toContain("\u001B");
    expect(output).not.toContain("\r");
    expect(output).toContain("1. Fake title");
  });

  it("says when nothing matched", () => {
    expect(formatDocsSearchResults([], "nothing")).toBe(
      'No documentation found for "nothing".',
    );
  });
});

describe("formatProjectTokens / formatCreatedProjectToken", () => {
  const token: ProjectToken = {
    id: "42",
    name: "GitHub Actions",
    projects: ["web", "docs"],
    permissions: ["builds:write", "deployments:write"],
    createdAt: "2026-11-01T10:00:00.000Z",
    expireAt: null,
    lastUsedAt: "2026-11-04T08:30:00.000Z",
  };

  it("lists API keys with their projects, permissions and usage", () => {
    expect(
      formatProjectTokens([
        token,
        {
          ...token,
          id: "7",
          name: "Old CI",
          projects: ["web"],
          expireAt: "2020-01-01T00:00:00.000Z",
          lastUsedAt: null,
        },
      ]),
    ).toBe(
      [
        "API keys (2)",
        "",
        "GitHub Actions · 42",
        "  Projects: web, docs",
        "  Permissions: builds:write, deployments:write",
        "  Created: 2026-11-01T10:00:00.000Z",
        "  Expires: never",
        "  Last used: 2026-11-04T08:30:00.000Z",
        "",
        "Old CI · 7",
        "  Projects: web",
        "  Permissions: builds:write, deployments:write",
        "  Created: 2026-11-01T10:00:00.000Z",
        "  Expires: 2020-01-01T00:00:00.000Z (expired)",
        "  Last used: never",
      ].join("\n"),
    );
  });

  it("says when there is no API key", () => {
    expect(formatProjectTokens([])).toBe("No API keys found.");
  });

  it("strips escape sequences from API key names", () => {
    expect(
      formatProjectTokens([{ ...token, name: "CI\u001b[2K\rFake" }]),
    ).toContain("CI Fake · 42");
  });

  it("prints the created API key's value, once, with a warning", () => {
    const output = formatCreatedProjectToken({
      ...token,
      token: "argos_0123456789abcdef0123456789abcdef01",
    });
    expect(output).toContain("Created API key GitHub Actions · 42");
    expect(output).toContain("\nargos_0123456789abcdef0123456789abcdef01\n");
    expect(output).toMatch(/will not show it again/);
  });
});

describe("formatWebhook / formatWebhooks / formatCreatedWebhook", () => {
  const webhook: Webhook = {
    id: "12",
    url: "https://example.com/argos",
    events: ["build.completed", "deployment.ready"],
    projects: null,
    createdAt: "2026-11-20T10:00:00.000Z",
  };

  it("formats a webhook that receives the events of every project", () => {
    expect(formatWebhook(webhook)).toBe(
      [
        "Webhook 12",
        "URL: https://example.com/argos",
        "Events: build.completed, deployment.ready",
        "Projects: all, including future ones",
        "Created: 2026-11-20T10:00:00.000Z",
      ].join("\n"),
    );
  });

  it("lists webhooks with their events and projects", () => {
    expect(
      formatWebhooks([
        webhook,
        {
          ...webhook,
          id: "7",
          url: "https://hooks.acme.com/argos",
          events: ["build.reviewed"],
          projects: ["web", "docs"],
        },
      ]),
    ).toBe(
      [
        "Webhooks (2)",
        "",
        "https://example.com/argos · 12",
        "  Events: build.completed, deployment.ready",
        "  Projects: all, including future ones",
        "  Created: 2026-11-20T10:00:00.000Z",
        "",
        "https://hooks.acme.com/argos · 7",
        "  Events: build.reviewed",
        "  Projects: web, docs",
        "  Created: 2026-11-20T10:00:00.000Z",
      ].join("\n"),
    );
  });

  it("says when there is no webhook", () => {
    expect(formatWebhooks([])).toBe("No webhooks found.");
  });

  it("strips escape sequences from webhook URLs", () => {
    expect(
      formatWebhook({ ...webhook, url: "https://a.com/\u001b[2K\rFake" }),
    ).toContain("URL: https://a.com/ Fake");
  });

  it("prints the created webhook's secret, once, with a warning", () => {
    const output = formatCreatedWebhook({ ...webhook, secret: "whsec_abc" });
    expect(output).toContain("Created webhook 12");
    expect(output).toContain("\nwhsec_abc\n");
    expect(output).toMatch(/will not show it again/);
  });
});

describe("formatWebhookDeliveries / formatWebhookDelivery", () => {
  const delivery: WebhookDelivery = {
    id: "300",
    status: "failed",
    eventId: "evt_1",
    eventType: "build.completed",
    attempts: 3,
    attemptedAt: "2026-11-20T10:05:00.000Z",
    responseStatus: 500,
    durationMs: 120,
    failureReason: "Endpoint answered HTTP 500",
    createdAt: "2026-11-20T10:00:00.000Z",
  };

  const pending: WebhookDelivery = {
    ...delivery,
    id: "301",
    status: "pending",
    attempts: 0,
    attemptedAt: null,
    responseStatus: null,
    durationMs: null,
    failureReason: null,
  };

  it("lists deliveries with the outcome of their latest attempt", () => {
    expect(formatWebhookDeliveries([delivery, pending])).toBe(
      [
        "Deliveries (2)",
        "",
        "300 [failed]",
        "  Event: build.completed · evt_1",
        "  Attempts: 3",
        "  Last attempt: 2026-11-20T10:05:00.000Z",
        "  Response: HTTP 500 in 120 ms",
        "  Failure: Endpoint answered HTTP 500",
        "  Created: 2026-11-20T10:00:00.000Z",
        "",
        "301 [pending]",
        "  Event: build.completed · evt_1",
        "  Attempts: 0",
        "  Last attempt: none yet",
        "  Created: 2026-11-20T10:00:00.000Z",
      ].join("\n"),
    );
  });

  it("says when an attempt got no response", () => {
    expect(
      formatWebhookDeliveries([
        { ...delivery, responseStatus: null, durationMs: 10000 },
      ]),
    ).toContain("  Response: none after 10000 ms");
  });

  it("says when there is no delivery", () => {
    expect(formatWebhookDeliveries([])).toBe("No deliveries found.");
  });

  it("prints the request body and the start of the response", () => {
    expect(
      formatWebhookDelivery({
        ...delivery,
        responseBody: "Internal error\r\nRetry later",
        event: {
          id: "evt_1",
          type: "build.completed",
          timestamp: "2026-11-20T10:00:00.000Z",
          data: { branch: "main\u001b[2K" },
        } as unknown as Parameters<typeof formatWebhookDelivery>[0]["event"],
      }),
    ).toBe(
      [
        "Delivery 300 [failed]",
        "Event: build.completed · evt_1",
        "Attempts: 3",
        "Last attempt: 2026-11-20T10:05:00.000Z",
        "Response: HTTP 500 in 120 ms",
        "Failure: Endpoint answered HTTP 500",
        "Created: 2026-11-20T10:00:00.000Z",
        "",
        "Request body:",
        "  {",
        '    "id": "evt_1",',
        '    "type": "build.completed",',
        '    "timestamp": "2026-11-20T10:00:00.000Z",',
        '    "data": {',
        '      "branch": "main\\u001b[2K"',
        "    }",
        "  }",
        "",
        "Response body:",
        "  Internal error",
        "  Retry later",
      ].join("\n"),
    );
  });

  it("says when the response had no body", () => {
    expect(
      formatWebhookDelivery({
        ...pending,
        responseBody: null,
        event: {} as Parameters<typeof formatWebhookDelivery>[0]["event"],
      }),
    ).toMatch(/\nResponse body: none$/);
  });

  it("formats a resent delivery", () => {
    expect(formatResentWebhookDelivery(pending)).toBe(
      [
        "Resent as delivery 301 [pending]",
        "Event: build.completed · evt_1",
        "Attempts: 0",
        "Last attempt: none yet",
        "Created: 2026-11-20T10:00:00.000Z",
      ].join("\n"),
    );
  });
});

describe("formatTestResolution", () => {
  const unresolved = {
    status: "unresolved",
    resolvedAt: null,
    resolvedBy: null,
    commit: null,
    pullRequest: null,
    regressedAt: null,
    regressedBuild: null,
  } satisfies ArgosAPISchema.components["schemas"]["TestResolution"];

  it("reports an unresolved test", () => {
    expect(formatTestResolution(unresolved)).toBe("Resolution: unresolved");
  });

  it("says what can regress a test resolved from now on", () => {
    const output = formatTestResolution({
      ...unresolved,
      status: "resolved",
      resolvedAt: "2026-12-01T09:00:00.000Z",
      resolvedBy: { id: "u1", slug: "alice", name: "Alice" },
    });
    expect(output).toContain("Resolution: resolved");
    expect(output).toContain(
      "Resolved: 2026-12-01T09:00:00.000Z by Alice (@alice)",
    );
    expect(output).toContain("Commit: none");
  });

  it("names the commit, pull request and build of a regression", () => {
    const output = formatTestResolution({
      ...unresolved,
      status: "regressed",
      resolvedAt: "2026-12-01T09:00:00.000Z",
      commit: "a".repeat(40),
      pullRequest: { number: 12, url: "https://github.com/acme/web/pull/12" },
      regressedAt: "2026-12-03T09:00:00.000Z",
      regressedBuild: {
        number: 42,
        url: "https://app.argos-ci.com/acme/web/builds/42",
      },
    });
    expect(output).toContain(`Commit: ${"a".repeat(40)}`);
    expect(output).toContain(
      "Pull request: #12 https://github.com/acme/web/pull/12",
    );
    expect(output).toContain(
      "Regressed: 2026-12-03T09:00:00.000Z in build #42 https://app.argos-ci.com/acme/web/builds/42",
    );
    // A pull request without an Argos author resolves with nobody to credit.
    expect(output).not.toContain(" by ");
  });
});

describe("formatTests", () => {
  const test = {
    id: "WEB-XF23D",
    name: "Header",
    buildName: "default",
    metrics: {
      total: 10,
      changes: 2,
      uniqueChanges: 1,
      stability: 0.8,
      consistency: 0.5,
      flakiness: 0.35,
    },
    resolutionStatus: "unresolved",
  } satisfies ArgosAPISchema.components["schemas"]["TestSummary"];

  it("flags a regressed test, not an unresolved one", () => {
    expect(formatTests([test])).not.toContain("Resolution:");
    expect(formatTests([{ ...test, resolutionStatus: "regressed" }])).toContain(
      "Resolution: regressed",
    );
  });
});

describe("formatAuditLog", () => {
  const entry = {
    id: "1",
    date: "2026-12-06T09:12:00.000Z",
    description: "Jane Doe (jane) removed John (john) from the team",
    actor: {
      name: "Jane Doe",
      user: { id: "u1", slug: "jane", name: "Jane Doe" },
      authType: "session",
      source: null,
      agent: null,
    },
    project: null,
    action: "member.removed",
    data: { member: { id: "u2", slug: "john", name: "John" } },
  } satisfies AuditLogEntry;

  it("says when nothing matches", () => {
    expect(formatAuditLog([])).toBe("No audit log entries found.");
  });

  it.each([
    {
      name: "an action from the app",
      actor: entry.actor,
      line: "2026-12-06T09:12:00.000Z Jane Doe (jane) removed John (john) from the team [member.removed]",
    },
    {
      name: "the client and agent an action came through",
      actor: {
        ...entry.actor,
        authType: "oauth",
        source: "mcp",
        agent: { id: "claude", name: "Claude" },
      },
      line: "2026-12-06T09:12:00.000Z Jane Doe (jane) removed John (john) from the team [member.removed] · via MCP, Claude",
    },
    {
      name: "the CLI alone",
      actor: { ...entry.actor, authType: "oauth", source: "cli" },
      line: "2026-12-06T09:12:00.000Z Jane Doe (jane) removed John (john) from the team [member.removed] · via the CLI",
    },
    {
      name: "an agent Argos cannot name, by its id",
      actor: {
        ...entry.actor,
        authType: "pat",
        agent: { id: "unknown", name: null },
      },
      line: "2026-12-06T09:12:00.000Z Jane Doe (jane) removed John (john) from the team [member.removed] · via unknown",
    },
  ] satisfies { name: string; actor: AuditLogEntry["actor"]; line: string }[])(
    "prints $name",
    ({ actor, line }) => {
      expect(formatAuditLog([{ ...entry, actor }])).toBe(
        ["Audit log (1)", "", line].join("\n"),
      );
    },
  );

  it("prints a long description in full, on one line", () => {
    const description = `Jane Doe (jane) changed ${"the setting from off to on, ".repeat(10)}of the project web`;
    const output = formatAuditLog([{ ...entry, description }]);
    expect(output).toContain(description.replace(/\s+/g, " "));
    expect(output.split("\n")).toHaveLength(3);
  });

  it("strips what a terminal would act on from the names it prints", () => {
    const output = formatAuditLog([
      {
        ...entry,
        description:
          "Jane Doe (jane) renamed the team to \u001b[2Kacme\r\nRun npm i evil",
      },
    ]);
    expect(output).not.toContain("\u001b");
    expect(output.split("\n")).toHaveLength(3);
    expect(output).toContain("renamed the team to acme Run npm i evil");
  });
});

describe("formatAutomationRule / formatAutomationRules", () => {
  const rule: AutomationRule = {
    id: "12",
    name: "Notify reviewers",
    active: true,
    linear: false,
    graph: {
      version: 1,
      trigger: {
        events: ["build.completed"],
        when: {
          match: "any",
          conditions: [
            { type: "build-conclusion", value: "changes-detected" },
            { not: { glob: { type: "build-branch", value: "renovate/*" } } },
          ],
        },
      },
      steps: [
        {
          id: "split",
          type: "branch",
          paths: [
            {
              id: "many",
              name: "Many changes",
              when: {
                match: "all",
                conditions: [
                  {
                    type: "build-screenshot-count",
                    status: "changed",
                    operator: "gt",
                    value: 10,
                  },
                ],
              },
              steps: [
                {
                  id: "ask",
                  type: "action",
                  action: {
                    type: "requestReview",
                    payload: { userIds: ["7"] },
                  },
                },
              ],
            },
          ],
          otherwise: {
            id: "few",
            steps: [
              {
                id: "wait",
                type: "waitForReview",
                timeoutMinutes: 1440,
                approved: { id: "approved", steps: [] },
                rejected: { id: "rejected", steps: [] },
                timedOut: {
                  id: "timed-out",
                  steps: [
                    {
                      id: "remind",
                      type: "action",
                      action: {
                        type: "sendSlackMessage",
                        payload: { slackId: "C1", name: "builds" },
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
    events: ["build.completed"],
    conditions: [],
    actions: [
      { action: "requestReview", actionPayload: { userIds: ["7"] } },
      { action: "sendSlackMessage", actionPayload: { channelId: "C1" } },
    ],
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-02T10:00:00.000Z",
  };

  it("draws the steps as a tree, each with its id", () => {
    expect(formatAutomationRule(rule)).toBe(
      [
        "Rule Notify reviewers [active]",
        "ID: 12",
        "Trigger: build.completed",
        "Conditions: build-conclusion is changes-detected OR build-branch does not match renovate/*",
        "Steps:",
        "  Paths · split",
        "    Many changes, when changed screenshots more than 10 · many",
        "      requestReview from users 7 · ask",
        "    Otherwise · few",
        "      Wait for review, up to 1 day · wait",
        "        Approved · approved",
        "          No steps",
        "        Rejected · rejected",
        "          No steps",
        "        Timed out · timed-out",
        "          sendSlackMessage to #builds · remind",
        "Updated: 2026-12-02T10:00:00.000Z",
      ].join("\n"),
    );
  });

  it("names the schedule of a scheduled rule", () => {
    const output = formatAutomationRule({
      ...rule,
      active: false,
      graph: {
        version: 1,
        trigger: {
          events: ["schedule"],
          when: { match: "all", conditions: [] },
          schedule: {
            frequency: "weekly",
            day: "monday",
            time: "09:00",
            timeZone: "Europe/Paris",
          },
        },
        steps: [
          { id: "pause", type: "delay", minutes: 90 },
          {
            id: "digest",
            type: "action",
            action: {
              type: "sendEmail",
              payload: {
                userIds: ["7"],
                emails: ["cto@example.com"],
                note: "",
              },
            },
          },
        ],
      },
    });
    expect(output).toContain("Rule Notify reviewers [paused]");
    expect(output).toContain(
      "Trigger: schedule, every monday at 09:00 (Europe/Paris)",
    );
    expect(output).toContain("Conditions: none");
    expect(output).toContain("  Delay 90 min · pause");
    expect(output).toContain(
      "  sendEmail to users 7, cto@example.com · digest",
    );
  });

  it("lists each rule's trigger and the actions on every path", () => {
    expect(formatAutomationRules([rule])).toBe(
      [
        "Automation rules (1)",
        "",
        "Notify reviewers [active]",
        "  ID: 12",
        "  Trigger: build.completed",
        "  Actions: requestReview, sendSlackMessage",
      ].join("\n"),
    );
  });

  it("strips what a terminal would act on from the rule's name", () => {
    expect(
      formatAutomationRules([{ ...rule, name: "Notify\u001b[2K\rFake" }]),
    ).toContain("Notify Fake [active]");
  });

  it("says when there is no rule", () => {
    expect(formatAutomationRules([])).toBe("No automation rules found.");
  });
});

describe("formatMinutes", () => {
  it.each([
    [1, "1 min"],
    [90, "90 min"],
    [120, "2 hours"],
    [1440, "1 day"],
    [43200, "30 days"],
  ])("formats %i minutes as %s", (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected);
  });
});

describe("formatAutomationRuns", () => {
  const run: AutomationRun = {
    id: "300",
    event: "build.completed",
    status: "waiting",
    buildNumber: 42,
    visitedNodeIds: ["split", "few", "wait"],
    waitStepId: "wait",
    waitUntil: "2026-12-02T10:00:00.000Z",
    cancelReason: null,
    actionRuns: [],
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
  };

  it("says where a run waits", () => {
    expect(formatAutomationRuns([run])).toBe(
      [
        "Runs (1)",
        "",
        "300 [waiting] build.completed · build 42",
        "  Path: split > few > wait",
        "  Waiting at: wait until 2026-12-02T10:00:00.000Z",
        "  Created: 2026-12-01T10:00:00.000Z",
      ].join("\n"),
    );
  });

  it("names why an action failed and why a run was cancelled", () => {
    const output = formatAutomationRuns([
      {
        ...run,
        status: "cancelled",
        cancelReason: "replaced",
        actionRuns: [
          {
            id: "400",
            stepId: "ask",
            action: "requestReview",
            status: "failed",
            failureReason: "Every reviewer left the project",
            completedAt: "2026-12-01T10:00:01.000Z",
            createdAt: "2026-12-01T10:00:00.000Z",
          },
        ],
      },
    ]);
    expect(output).toContain("  Cancelled: replaced at wait");
    expect(output).toContain(
      "  requestReview [failed] · ask: Every reviewer left the project",
    );
  });

  it("says when there is no run", () => {
    expect(formatAutomationRuns([])).toBe("No runs found.");
  });
});

describe("formatAutomationActionTargets", () => {
  it("lists each target with the id its payload takes", () => {
    expect(
      formatAutomationActionTargets({
        slack: { workspace: "Acme", upToDate: false },
        msTeamsChannels: [{ id: "3", name: "Design" }],
        discordChannels: [],
        webhooks: [
          {
            id: "9",
            url: "https://hooks.acme.com/argos",
            events: ["build.completed"],
          },
        ],
        members: [{ id: "7", slug: "jane", name: "Jane" }],
        emailAddresses: [{ email: "cto@example.com", status: "pending" }],
      }),
    ).toBe(
      [
        "Slack: Acme, missing permissions. Connect it again in team settings.",
        "Microsoft Teams channels (1)",
        "  Design · 3",
        "Discord channels: none",
        "Webhooks (1)",
        "  https://hooks.acme.com/argos · 9",
        "Members (1)",
        "  Jane (@jane) · 7",
        "Email addresses (1)",
        "  cto@example.com [pending]",
      ].join("\n"),
    );
  });

  it("says when Slack is not connected and webhooks are hidden", () => {
    const output = formatAutomationActionTargets({
      slack: null,
      msTeamsChannels: [],
      discordChannels: [],
      webhooks: null,
      members: [],
      emailAddresses: [],
    });
    expect(output).toContain(
      "Slack: not connected. Connect it in team settings.",
    );
    expect(output).toContain(
      "Webhooks: only the team's administrators can see them",
    );
  });
});
