import type { ArgosAPISchema } from "@argos-ci/api-client";
import type { DiffConfig } from "@argos-ci/core";

import { isBuildPending, type BuildSummary } from "./build";
import type { DocsSearchResult } from "./docs";
import type { SnapshotDownload } from "./download";
import type { LocalDiff, LocalDiffResult } from "./local-diff";
import { sanitizeTerminalBlock, sanitizeTerminalText } from "./terminal";
import { formatInTimeZone } from "./time-zone";

type Agent = ArgosAPISchema.components["schemas"]["Agent"];
type Build = ArgosAPISchema.components["schemas"]["Build"];
type BuildSummaryGroup =
  ArgosAPISchema.components["schemas"]["BuildSummaryGroup"];
type BuildSummaryDiff =
  ArgosAPISchema.components["schemas"]["BuildSummaryDiff"];
type SnapshotDiff = ArgosAPISchema.components["schemas"]["SnapshotDiff"];
type SnapshotDiffStatus = SnapshotDiff["status"];
type TestMetrics = ArgosAPISchema.components["schemas"]["TestMetrics"];
type TestDetails = ArgosAPISchema.components["schemas"]["TestDetails"];
type TestChange = ArgosAPISchema.components["schemas"]["TestChange"];
type TestChangeOccurrence =
  ArgosAPISchema.components["schemas"]["TestChangeOccurrence"];
type Change = ArgosAPISchema.components["schemas"]["Change"];
type BuildReview = ArgosAPISchema.components["schemas"]["BuildReview"];
type Comment = ArgosAPISchema.components["schemas"]["Comment"];
export type Explanation =
  ArgosAPISchema.components["schemas"]["BuildExplanation"];
type BuildExplanations =
  ArgosAPISchema.operations["listBuildExplanations"]["responses"][200]["content"]["application/json"];
type User = ArgosAPISchema.components["schemas"]["User"];
type Project = ArgosAPISchema.components["schemas"]["Project"];
type AccountAnalytics =
  ArgosAPISchema.components["schemas"]["AccountAnalytics"];
type AccountDetails = ArgosAPISchema.components["schemas"]["AccountDetails"];
type AccountTestMinutes =
  ArgosAPISchema.components["schemas"]["AccountTestMinutes"];
type FreeTestMinutes =
  AccountTestMinutes["suites"][number]["freeTestMinutes"][number];
type TeamMember = ArgosAPISchema.components["schemas"]["TeamMember"];
type TeamInvite = ArgosAPISchema.components["schemas"]["TeamInvite"];
type TeamDomain = ArgosAPISchema.components["schemas"]["TeamDomain"];
type AuditLogEntry = ArgosAPISchema.components["schemas"]["AuditLogEntry"];
type InviteLink = ArgosAPISchema.components["schemas"]["InviteLink"];
type ProjectContributor =
  ArgosAPISchema.components["schemas"]["ProjectContributor"];
type ProjectDomain = ArgosAPISchema.components["schemas"]["ProjectDomain"];
type ProjectToken = ArgosAPISchema.components["schemas"]["ProjectToken"];
type CreatedProjectToken =
  ArgosAPISchema.components["schemas"]["CreatedProjectToken"];
type IgnoredChange = ArgosAPISchema.components["schemas"]["IgnoredChange"];
type Media = ArgosAPISchema.components["schemas"]["Media"];
type MediaVersion = ArgosAPISchema.components["schemas"]["MediaVersion"];
type TestSummary = ArgosAPISchema.components["schemas"]["TestSummary"];
type TestResolution = ArgosAPISchema.components["schemas"]["TestResolution"];
type BuildReviewers = ArgosAPISchema.components["schemas"]["BuildReviewers"];
type NotificationSubscription =
  ArgosAPISchema.components["schemas"]["NotificationSubscription"];
type AutomationRule = ArgosAPISchema.components["schemas"]["AutomationRule"];
type AutomationConditionGroup = AutomationRule["graph"]["trigger"]["when"];
type AutomationCondition = AutomationConditionGroup["conditions"][number];
type AutomationSchedule = NonNullable<
  AutomationRule["graph"]["trigger"]["schedule"]
>;
type AutomationStep =
  ArgosAPISchema.components["schemas"]["AutomationStepOutput"];
type AutomationAction =
  ArgosAPISchema.components["schemas"]["AutomationActionInputOutput"];
type AutomationRun = ArgosAPISchema.components["schemas"]["AutomationRun"];
type AutomationActionRun =
  ArgosAPISchema.components["schemas"]["AutomationActionRun"];
type AutomationActionTargets =
  ArgosAPISchema.components["schemas"]["AutomationActionTargets"];
type AutomationTest = ArgosAPISchema.components["schemas"]["AutomationTest"];
type AutomationEmailAddress =
  ArgosAPISchema.operations["resendAutomationEmailConfirmation"]["responses"][200]["content"]["application/json"];
type Webhook = ArgosAPISchema.components["schemas"]["Webhook"];
type CreatedWebhook = ArgosAPISchema.components["schemas"]["CreatedWebhook"];
type WebhookDelivery = ArgosAPISchema.components["schemas"]["WebhookDelivery"];
type WebhookDeliveryDetail =
  ArgosAPISchema.components["schemas"]["WebhookDeliveryDetail"];
/** A deployment as returned by `listProjectDeployments`; it has no named schema. */
export type ProjectDeployment =
  ArgosAPISchema.operations["listProjectDeployments"]["responses"][200]["content"]["application/json"]["results"][number];
type TestInsights = ArgosAPISchema.components["schemas"]["TestInsights"];
type TestSuiteInsights =
  ArgosAPISchema.components["schemas"]["TestSuiteInsights"];
type TestRun = ArgosAPISchema.components["schemas"]["TestRun"];
type TestCaseRanking = ArgosAPISchema.components["schemas"]["TestCaseRanking"];
type RankedTestCase = ArgosAPISchema.components["schemas"]["RankedTestCase"];
type TestCaseDetails = ArgosAPISchema.components["schemas"]["TestCaseDetails"];
type TestCaseRun = ArgosAPISchema.components["schemas"]["TestCaseRun"];
/** The rankings `listTestCases` takes, as the `--ranking` flag names them. */
export type TestCaseRankingName =
  ArgosAPISchema.operations["listTestCases"]["parameters"]["query"]["ranking"];

/** Render a scalar, using `-` for empty values. */
export function formatValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  return String(value);
}

/** Render a flag as `yes` / `no`. */
function formatBoolean(value: boolean): string {
  return value ? "yes" : "no";
}

function formatUser(user: User | null | undefined): string {
  if (!user) {
    return "-";
  }
  return user.name ? `${user.name} (@${user.slug})` : `@${user.slug}`;
}

function formatAgent(agent: Agent): string {
  return sanitizeTerminalText(agent.name ?? agent.id);
}

/** Who did something, and the coding agent that did it for them. */
function formatAuthor(author: {
  user: User | null;
  agent: Agent | null;
}): string {
  const { user, agent } = author;
  return agent
    ? `${formatUser(user)} via ${formatAgent(agent)}`
    : formatUser(user);
}

export function formatMe(user: User): string {
  return [
    `Logged in to Argos as ${formatUser(user)}.`,
    `Slug: ${user.slug}`,
    `Name: ${formatValue(user.name)}`,
  ].join("\n");
}

export function formatCreatedProject(project: Project): string {
  return [
    `Created project ${project.account.slug}/${project.name}.`,
    `ID: ${project.id}`,
    `Name: ${project.name}`,
    `Account: ${project.account.slug}`,
    `Default base branch: ${formatValue(project.defaultBaseBranch)}`,
  ].join("\n");
}

export function formatProject(project: Project): string {
  return [
    `Project ${project.account.slug}/${project.name}`,
    `ID: ${project.id}`,
    `Visibility: ${project.private ? "private" : "public"}`,
    `Default base branch: ${formatValue(project.defaultBaseBranch)}`,
    `Auto-approved branches: ${project.autoApprovalEnabled ? formatValue(project.autoApprovedBranchGlob) : "none"}`,
    `Summary check: ${project.summaryCheck}`,
    `PR comment: ${formatBoolean(project.prCommentEnabled)}`,
    `Default user level: ${formatValue(project.defaultUserLevel)}`,
    `Ignore changes: ${formatIgnoreConfig(project.ignoreConfig)}`,
    `Deployments: ${formatBoolean(project.deploymentEnabled)} (${project.deploymentAuth}, production branches ${formatValue(project.deploymentProductionBranchGlob)})`,
    `GitHub Actions OIDC: ${formatBoolean(project.githubActionsOidcEnabled)}`,
    `Tokenless auth: ${formatBoolean(project.tokenlessAuthEnabled)}`,
  ].join("\n");
}

function formatIgnoreConfig(config: Project["ignoreConfig"]): string {
  if (!config.enabled) {
    return "disabled";
  }
  const autoIgnore = config.autoIgnore;
  return autoIgnore
    ? `enabled, auto-ignore after ${autoIgnore.changes} occurrences`
    : "enabled, auto-ignore off";
}

export function formatStats(stats: Build["stats"]): string {
  if (!stats) {
    return "-";
  }
  return [
    `total ${stats.total}`,
    `changed ${stats.changed}`,
    `added ${stats.added}`,
    `removed ${stats.removed}`,
    `unchanged ${stats.unchanged}`,
  ].join(", ");
}

const SNAPSHOT_STATUS_ORDER: SnapshotDiffStatus[] = [
  "changed",
  "added",
  "removed",
  "unchanged",
  "ignored",
  "pending",
  "failure",
  "retryFailure",
];

export function formatSnapshotSummary(diffs: SnapshotDiff[]): string {
  const counts = new Map<SnapshotDiffStatus, number>();
  for (const diff of diffs) {
    counts.set(diff.status, (counts.get(diff.status) ?? 0) + 1);
  }
  return SNAPSHOT_STATUS_ORDER.map((status) => {
    const count = counts.get(status);
    return count ? `${status} ${count}` : null;
  })
    .filter((part): part is string => Boolean(part))
    .join(", ");
}

export function formatBuild(build: Build): string {
  return [
    `Build #${build.number}`,
    `Status: ${build.status}`,
    `Snapshots: ${formatStats(build.stats)}`,
    `Conclusion: ${formatValue(build.conclusion)}`,
    `Branch: ${formatValue(build.head?.branch)}`,
    `Commit: ${formatValue(build.head?.sha)}`,
    `Base branch: ${formatValue(build.base?.branch)}`,
    `Base commit: ${formatValue(build.base?.sha)}`,
    `URL: ${build.url}`,
  ].join("\n");
}

/** Render a 0–1 metric to two decimals, or `-` when absent. */
function formatRatio(value: number | null | undefined): string {
  return value === null || value === undefined ? "-" : value.toFixed(2);
}

/** Compact one-line summary of a test's flakiness metrics. */
function formatFlakiness(metrics: TestMetrics): string {
  return `${formatRatio(metrics.flakiness)} (stability ${formatRatio(metrics.stability)}, consistency ${formatRatio(metrics.consistency)})`;
}

/** The images of a diff: what changed, before and after. */
function formatDiffFiles(files: {
  mask: string | null | undefined;
  base: string | null | undefined;
  head: string | null | undefined;
}): string[] {
  return [
    `  Mask: ${formatValue(files.mask)}`,
    `  Base file: ${formatValue(files.base)}`,
    `  Head file: ${formatValue(files.head)}`,
  ];
}

/** Human-readable lines for a single snapshot diff. */
function formatSnapshotDiff(diff: SnapshotDiff, build: Build): string[] {
  const lines = [
    `${diff.name} [${diff.status}]`,
    `  Review: ${build.url}/${diff.id}`,
    ...formatDiffFiles({
      mask: diff.url,
      base: diff.base?.url,
      head: diff.head?.url,
    }),
    `  Score: ${formatValue(diff.score)}`,
    `  Group: ${formatValue(diff.group)}`,
  ];
  if (diff.test) {
    lines.push(`  Flakiness: ${formatFlakiness(diff.test.metrics)}`);
  }
  if (diff.change) {
    const ignored = diff.change.ignored ? " [ignored]" : "";
    lines.push(
      `  Change: ${diff.change.id}${ignored} · ${diff.change.occurrences} occurrences`,
    );
  }
  return lines;
}

export function formatSnapshots(diffs: SnapshotDiff[], build: Build): string {
  if (diffs.length === 0) {
    return "No snapshots found.";
  }
  return [
    `Snapshots for build #${build.number}`,
    `Count: ${diffs.length}`,
    `Summary: ${formatSnapshotSummary(diffs)}`,
    "",
    ...diffs.flatMap((diff) => [...formatSnapshotDiff(diff, build), ""]),
  ]
    .slice(0, -1)
    .join("\n");
}

/** Where a change is, and how content moved, in pixels of the screenshot. */
function formatRect(rect: {
  x: number;
  y: number;
  width: number;
  height: number;
}): string {
  return `${rect.width}x${rect.height} at ${rect.x},${rect.y}`;
}

/** What points at the cause of a change, leaving out what is not known. */
function formatSummaryDiff(diff: BuildSummaryDiff): string[] {
  const viewport = diff.viewport
    ? ` · ${diff.viewport.width}x${diff.viewport.height}`
    : "";
  const lines = [`${sanitizeTerminalText(diff.name)} · ${diff.id}${viewport}`];
  if (diff.pageUrl) {
    lines.push(`  Page: ${sanitizeTerminalText(diff.pageUrl)}`);
  }
  if (diff.score !== null) {
    lines.push(`  Score: ${diff.score}`);
  }
  if (diff.flakiness !== null) {
    lines.push(`  Flakiness: ${formatRatio(diff.flakiness)}`);
  }
  if (diff.changeId) {
    lines.push(
      `  Change: ${diff.changeId} · ${formatRuns(diff.occurrences ?? 0, "occurrence")}`,
    );
  }
  if (diff.regions?.length) {
    lines.push(`  Changed: ${diff.regions.map(formatRect).join("; ")}`);
  }
  if (diff.moves?.length) {
    const moves = diff.moves.map(
      (move) => `${formatRect(move)} by ${move.dx},${move.dy}`,
    );
    lines.push(`  Moved: ${moves.join("; ")}`);
  }
  if (diff.textDiff) {
    lines.push(
      "  Text diff:",
      indent(indent(sanitizeTerminalBlock(diff.textDiff))),
    );
  }
  return lines;
}

function formatSummaryGroup(group: BuildSummaryGroup): string {
  const { example, diffs, count } = group;
  const key = group.group ? ` · group ${group.group}` : "";
  const lines = [
    `${formatRuns(count, "snapshot")} [${group.status}]${key}`,
    ...formatDiffFiles({
      mask: example.diffUrl,
      base: example.baseUrl,
      head: example.headUrl,
    }),
    ...diffs.flatMap(formatSummaryDiff).map(indent),
  ];
  if (count > diffs.length) {
    lines.push(
      `  and ${formatCount(count - diffs.length)} more: see \`argos build snapshots\``,
    );
  }
  return lines.join("\n");
}

function formatIdenticalBuild(
  identicalBuild: BuildSummary["identicalBuild"],
): string[] {
  if (!identicalBuild) {
    return [];
  }
  const { number, status, url, reviews } = identicalBuild;
  return [
    `Same changes as: build #${number} [${status}] ${url}`,
    ...reviews.map(
      (review) =>
        `  ${review.state} by ${formatAuthor(review)}, ${review.date}`,
    ),
  ];
}

/** What differs in how the snapshots were captured: a browser update, say. */
function formatMetadataChanges(
  changes: BuildSummary["metadataChanges"],
): string[] {
  if (changes.length === 0) {
    return [];
  }
  return [
    "Captured differently:",
    ...changes.map((change) => {
      const base = formatValue(sanitizeTerminalText(change.base));
      const head = formatValue(sanitizeTerminalText(change.head));
      return `  ${change.field}: ${base} → ${head} (${formatRuns(change.count, "snapshot")})`;
    }),
  ];
}

/** The changes of a build, or why it lists none. */
function formatSummaryChanges(summary: BuildSummary): string[] {
  const { groups, pageInfo } = summary;
  if (isBuildPending(summary)) {
    return ["Still processing. Try again in a moment."];
  }
  if (summary.conclusion === null) {
    return ["Argos did not compare this build."];
  }
  if (groups.length === 0) {
    return ["No changes to review."];
  }
  const hidden = pageInfo.total - groups.length;
  return [
    `Changes (${formatRuns(pageInfo.total, "group")})`,
    ...groups.map(formatSummaryGroup),
    ...(hidden > 0
      ? [
          `${formatRuns(hidden, "more group")}: pass --limit ${pageInfo.total} to see every change.`,
        ]
      : []),
  ];
}

export function formatBuildSummary(summary: BuildSummary): string {
  const { head, base } = summary;
  const header = [
    `Build #${summary.number} [${summary.status}]`,
    `Name: ${sanitizeTerminalText(summary.name)}`,
    `Snapshots: ${formatStats(summary.stats)}`,
    ...summary.pullRequests.map((pullRequest) =>
      [
        `Pull request: #${pullRequest.number}`,
        sanitizeTerminalText(pullRequest.title),
        pullRequest.url,
      ]
        .filter(Boolean)
        .join(" "),
    ),
    `Head: ${sanitizeTerminalText(head.branch)} ${head.sha}`,
    base
      ? `Baseline: ${sanitizeTerminalText(base.branch)} ${base.sha}${base.build ? ` (build #${base.build.number})` : ""}`
      : "Baseline: none",
    ...formatIdenticalBuild(summary.identicalBuild),
    ...formatMetadataChanges(summary.metadataChanges),
    `URL: ${summary.url}`,
  ].join("\n");
  return [header, ...formatSummaryChanges(summary)].join("\n\n");
}

export function formatBuilds(builds: Build[]): string {
  if (builds.length === 0) {
    return "No builds found.";
  }
  return [
    `Builds (${builds.length})`,
    "",
    ...builds.flatMap((build) => [
      `#${build.number} [${build.status}]`,
      `  Branch: ${formatValue(build.head.branch)}`,
      `  Commit: ${formatValue(build.head.sha)}`,
      `  Snapshots: ${formatStats(build.stats)}`,
      `  URL: ${build.url}`,
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

/**
 * Format the result of a download. `kind` names what was downloaded, e.g.
 * `baseline snapshot`, and is pluralized as needed.
 */
export function formatSnapshotDownload(
  download: SnapshotDownload,
  kind = "snapshot",
): string {
  const { build, directory, files } = download;
  if (files.length === 0) {
    return `Build #${build.number} has no ${kind}s to download.`;
  }
  return [
    `Downloaded ${files.length} ${kind}${files.length === 1 ? "" : "s"} of build #${build.number} to ${directory}`,
    `Branch: ${formatValue(build.head.branch)}`,
    `Commit: ${formatValue(build.head.sha)}`,
    `URL: ${build.url}`,
  ].join("\n");
}

function formatDiffSettings(diff: DiffConfig): string {
  return typeof diff === "string" ? `"${diff}"` : "custom detectors";
}

/** A changed screenshot, with what reported it. */
function formatLocalChange(result: LocalDiffResult, diff: DiffConfig): string {
  const reporting = (result.detectors ?? []).flatMap((detector, index) =>
    detector.reported ? [index + 1] : [],
  );
  const details = [
    `${formatPercent(result.score, 4)} changed`,
    `detector${reporting.length === 1 ? "" : "s"} ${reporting.join(", ")}`,
    ...(result.diff && result.diff !== diff
      ? [`its own settings: ${formatDiffSettings(result.diff)}`]
      : []),
  ];
  return `${result.name} (${details.join("; ")})`;
}

export function formatLocalDiff(localDiff: LocalDiff): string {
  const { diff, output, results } = localDiff;
  const withStatus = (status: LocalDiffResult["status"]) =>
    results.filter((result) => result.status === status);
  const changed = withStatus("changed");
  const unchanged = withStatus("unchanged");
  const failures = withStatus("failure");
  const compared = changed.length + unchanged.length;
  const lines = [
    `Compared ${formatRuns(compared, "screenshot")} with ${formatDiffSettings(diff)}`,
  ];
  if (compared === 0) {
    lines.push(
      "No screenshot has a baseline of the same name. Names are paths inside each directory: check that both start at the same level.",
    );
  }
  const sections: [string, string[]][] = [
    ["Changed", changed.map((result) => formatLocalChange(result, diff))],
    ["Added", withStatus("added").map((result) => result.name)],
    ["Removed", withStatus("removed").map((result) => result.name)],
  ];
  for (const [title, names] of sections) {
    if (names.length > 0) {
      lines.push(
        `${title} (${names.length}):`,
        ...names.map((name) => `  ${name}`),
      );
    }
  }
  lines.push(`Unchanged: ${unchanged.length}`);
  if (failures.length > 0) {
    lines.push(`Not compared: ${failures.length} taken when a test failed`);
  }
  if (output && changed.length > 0) {
    lines.push(`Masks: ${output}`);
  }
  return lines.join("\n");
}

/** When and where a change was captured, on one line. */
function formatOccurrence(occurrence: TestChangeOccurrence): string {
  return `${occurrence.date} in build #${occurrence.buildNumber}`;
}

export function formatTest(test: TestDetails): string {
  const lines = [
    `Snapshot test ${test.id} [${test.status}]`,
    `Name: ${test.name}`,
    `Build name: ${test.buildName}`,
    `Flakiness: ${formatFlakiness(test.metrics)}`,
    `Builds: ${test.metrics.total}`,
    `Changes: ${test.metrics.changes} (${test.metrics.uniqueChanges} seen only once)`,
  ];
  if (test.firstSeenChange) {
    lines.push(`First change: ${formatOccurrence(test.firstSeenChange)}`);
  }
  if (test.lastSeenChange) {
    lines.push(`Last change: ${formatOccurrence(test.lastSeenChange)}`);
  }
  lines.push(formatTestResolution(test.resolution));
  lines.push(`URL: ${test.url}`);
  return lines.join("\n");
}

export function formatTestResolution(resolution: TestResolution): string {
  const { status, resolvedAt, resolvedBy, commit, pullRequest } = resolution;
  const { regressedAt, regressedBuild } = resolution;
  const lines = [`Resolution: ${status}`];
  if (resolvedAt) {
    const by = resolvedBy ? ` by ${formatUser(resolvedBy)}` : "";
    lines.push(`Resolved: ${resolvedAt}${by}`);
    lines.push(
      commit
        ? `Commit: ${commit} (only reference builds containing it can regress the snapshot test)`
        : "Commit: none (any reference build since the resolution can regress the snapshot test)",
    );
  }
  if (pullRequest) {
    lines.push(`Pull request: #${pullRequest.number} ${pullRequest.url}`);
  }
  if (regressedAt) {
    const where = regressedBuild
      ? ` in build #${regressedBuild.number} ${regressedBuild.url}`
      : "";
    lines.push(`Regressed: ${regressedAt}${where}`);
  }
  return lines.join("\n");
}

export function formatTestChanges(changes: TestChange[]): string {
  if (changes.length === 0) {
    return "No changes found.";
  }
  return [
    `Changes (${changes.length})`,
    "",
    ...changes.flatMap((change) => [
      `${change.id}${change.ignored ? " [ignored]" : ""}`,
      `  Occurrences: ${change.occurrences}`,
      `  First seen: ${formatOccurrence(change.firstSeen)}`,
      `  Last seen: ${formatOccurrence(change.lastSeen)}`,
      ...formatDiffFiles({
        mask: change.diff.url,
        base: change.diff.base?.url,
        head: change.diff.head?.url,
      }),
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

export function formatChange(change: Change): string {
  return [
    `Change ${change.id}`,
    `Ignored: ${change.ignored ? "yes" : "no"}`,
    `Occurrences: ${change.occurrences}`,
  ].join("\n");
}

export function formatReview(review: BuildReview): string {
  const lines = [
    `Review #${review.id}`,
    `State: ${review.state}`,
    `Author: ${formatUser(review.user)}`,
    `Date: ${review.date}`,
  ];
  if (review.dismissedAt) {
    lines.push(
      `Dismissed: ${review.dismissedAt} by ${formatUser(review.dismissedBy)}`,
    );
  }
  return lines.join("\n");
}

export function formatReviews(reviews: BuildReview[]): string {
  if (reviews.length === 0) {
    return "No reviews found.";
  }
  return [
    `Reviews (${reviews.length})`,
    "",
    ...reviews.flatMap((review) => [
      `#${review.id} [${review.state}${review.dismissedAt ? ", dismissed" : ""}]`,
      `  Author: ${formatUser(review.user)}`,
      `  Date: ${review.date}`,
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

export function formatAnalytics(
  analytics: AccountAnalytics,
  context: {
    account: string;
    from: string;
    to?: string | undefined;
    groupBy: string;
    timeZone: string;
  },
): string {
  const { screenshots, builds } = analytics;
  const { from, to, timeZone } = context;
  const lines = [
    `Analytics for ${context.account}`,
    `Period: ${formatInTimeZone(from, timeZone)} → ${to ? formatInTimeZone(to, timeZone) : "now"} (grouped by ${context.groupBy} in ${timeZone})`,
    "",
    `Builds: ${builds.all.total}`,
    `  Changes detected: ${builds.all.changesDetected}`,
    `  No changes: ${builds.all.noChanges}`,
    `  Accepted: ${builds.all.accepted}`,
    `  Rejected: ${builds.all.rejected}`,
    `Screenshots: ${screenshots.all.total}`,
  ];

  // Resolve project IDs (the keys of the `all.projects` count maps) to names.
  const names = new Map<string, string>();
  for (const project of [...builds.projects, ...screenshots.projects]) {
    names.set(project.id, project.name);
  }
  const ids = new Set([
    ...Object.keys(builds.all.projects),
    ...Object.keys(screenshots.all.projects),
  ]);
  if (ids.size > 0) {
    const rows = [...ids]
      .map((id) => ({
        name: names.get(id) ?? id,
        builds: builds.all.projects[id] ?? 0,
        screenshots: screenshots.all.projects[id] ?? 0,
      }))
      .sort((a, b) => b.builds - a.builds || b.screenshots - a.screenshots);
    lines.push("", `Projects (${rows.length}):`);
    for (const row of rows) {
      lines.push(
        `  ${row.name}: ${row.builds} builds, ${row.screenshots} screenshots`,
      );
    }
  }

  return lines.join("\n");
}

function indent(text: string): string {
  return text
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");
}

function formatAnchor(anchor: Comment["anchor"]): string | null {
  if (!anchor) {
    return null;
  }
  switch (anchor.type) {
    case "point":
      return `point ${anchor.x},${anchor.y}`;
    case "area":
      return `area ${anchor.x},${anchor.y} ${anchor.width}x${anchor.height}`;
    case "lines":
      return `lines ${anchor.from}-${anchor.to}`;
  }
}

function formatReactions(reactions: Comment["reactions"]): string | null {
  if (reactions.length === 0) {
    return null;
  }
  return reactions.map((r) => `${r.emoji} ${r.count}`).join(" ");
}

/**
 * What a comment points at: the diff or the spot on the media, and the upload that
 * spot describes.
 *
 * Shared by the single-comment and list renderings, because a pin a listing does
 * not print is a review an agent cannot act on.
 */
function formatCommentTarget(comment: Comment): string[] {
  const lines: string[] = [];
  const anchor = formatAnchor(comment.anchor);

  if (comment.screenshotDiffId) {
    lines.push(
      `Diff: ${comment.screenshotDiffId}${anchor ? ` (${anchor})` : ""}`,
    );
  } else if (anchor) {
    // A comment on a media carries an anchor with no diff behind it: the point is
    // on the media itself. Without this the pin would not show up at all.
    lines.push(`Pinned: ${anchor}`);
  }

  if (comment.mediaVersionId) {
    // The version the pin was placed on. It only matters once the media has been
    // re-uploaded, but that is exactly when reading the pin against the newest
    // file points at the wrong pixel — `argos media versions` resolves it.
    lines.push(`Media version: ${comment.mediaVersionId}`);
  }

  return lines;
}

export function formatComment(comment: Comment): string {
  const lines = [
    `Comment #${comment.id}`,
    `Author: ${formatUser(comment.author)}`,
  ];
  if (comment.threadId) {
    lines.push(`Reply to: ${comment.threadId}`);
  }
  lines.push(...formatCommentTarget(comment));
  if (comment.pending) {
    lines.push("Pending: draft (only visible to you)");
  }
  if (comment.resolvedAt) {
    lines.push(`Resolved: ${comment.resolvedAt}`);
  }
  const reactions = formatReactions(comment.reactions);
  if (reactions) {
    lines.push(`Reactions: ${reactions}`);
  }
  lines.push(
    `Date: ${comment.createdAt}${comment.editedAt ? " (edited)" : ""}`,
  );
  lines.push("", indent(comment.text));
  return lines.join("\n");
}

export function formatComments(comments: Comment[]): string {
  if (comments.length === 0) {
    return "No comments found.";
  }
  return [
    `Comments (${comments.length})`,
    "",
    ...comments.flatMap((comment) => {
      const tags = [
        comment.threadId ? "reply" : "thread",
        comment.pending ? "draft" : null,
        comment.resolvedAt ? "resolved" : null,
      ].filter(Boolean);
      return [
        `#${comment.id} [${tags.join(", ")}] ${formatUser(comment.author)}`,
        // Where it points, and on which upload. A pin is the whole content of a
        // comment on a screenshot, so a listing that drops it says nothing about
        // what has to change — and the version is what resolves the pin to the
        // bytes its author was looking at.
        ...formatCommentTarget(comment).map((line) => indent(line)),
        indent(comment.text),
        "",
      ];
    }),
  ]
    .slice(0, -1)
    .join("\n");
}

export function formatExplanation(explanation: Explanation): string {
  const { screenshotDiffIds, createdAt, updatedAt } = explanation;
  return [
    `Explanation #${explanation.id} [${explanation.verdict}]`,
    `Author: ${formatAuthor(explanation)}`,
    `Written on: build #${explanation.buildNumber}, ${createdAt}`,
    ...(updatedAt === createdAt ? [] : [`Updated: ${updatedAt}`]),
    `Covers: ${formatRuns(screenshotDiffIds.length, "diff")} (${screenshotDiffIds.join(", ")})`,
    "",
    indent(sanitizeTerminalBlock(explanation.reason)),
  ].join("\n");
}

export function formatExplanations(data: BuildExplanations): string {
  const { explanations, unexplainedScreenshotDiffIds: unexplained } = data;
  if (explanations.length === 0) {
    return "No explanations found.";
  }
  return [
    `Explanations (${explanations.length})`,
    ...explanations.map(formatExplanation),
    unexplained.length > 0
      ? `Not explained: ${formatRuns(unexplained.length, "diff")} (${unexplained.join(", ")})`
      : "Every change is explained.",
  ].join("\n\n");
}

/** "1200 / 5000", or "1200" when the plan states no included amount. */
function formatUsage(used: number, included: number | null): string {
  return included === null ? `${used}` : `${used} / ${included}`;
}

export function formatAccount(account: AccountDetails): string {
  const lines = [
    `Account ${account.slug} (${account.type})`,
    `ID: ${account.id}`,
    `Name: ${formatValue(account.name)}`,
    `Plan: ${formatValue(account.plan?.name)}`,
    `Period: ${formatValue(account.periodStartDate)} → ${formatValue(account.periodEndDate)}`,
    `Screenshots: ${account.currentPeriodScreenshots} / ${account.includedScreenshots} (${Math.round(account.consumptionRatio * 100)}%)`,
  ];
  if (account.additionalScreenshotsCost > 0) {
    lines.push(
      `Additional screenshots cost: ${account.additionalScreenshotsCost}`,
    );
  }
  lines.push(
    `Test minutes: ${formatUsage(account.currentPeriodTestMinutes, account.includedTestMinutes)}`,
  );
  if (account.additionalTestMinutesCost > 0) {
    lines.push(
      `Additional test minutes cost: ${account.additionalTestMinutesCost}`,
    );
  }
  if (account.defaultUserLevel) {
    lines.push(`Default user level: ${account.defaultUserLevel}`);
  }
  return lines.join("\n");
}

const FREE_TEST_MINUTES_REASONS: Record<FreeTestMinutes["reason"], string> = {
  not_balanced: "not balanced by Argos",
  first_runs: "first balanced runs",
  low_gain: "not enough faster",
};

const TEST_BALANCING_LIMITS: Record<
  NonNullable<AccountTestMinutes["limitedBy"]>,
  string
> = {
  spend_limit:
    "The team reached its spend limit: Argos no longer balances the tests of new commits. Raise the limit, or wait for the next period.",
  included_test_minutes:
    "The account used the test minutes its plan includes: Argos no longer balances the tests of new commits until the next period.",
};

/** What an account used of its test minutes, then a row per suite. */
export function formatAccountTestMinutes(usage: AccountTestMinutes): string {
  const lines = [
    `Test minutes: ${formatUsage(usage.testMinutes, usage.includedTestMinutes)}`,
    `Period: ${usage.periodStartDate} → ${usage.periodEndDate}`,
  ];
  if (usage.additionalTestMinutesCost > 0) {
    lines.push(`Additional cost: ${usage.additionalTestMinutesCost}`);
  }
  if (usage.limitedBy) {
    lines.push(TEST_BALANCING_LIMITS[usage.limitedBy]);
  }
  if (usage.suites.length === 0) {
    return [...lines, "", "No suite ran in this period."].join("\n");
  }
  const table = formatTable(
    [
      { header: "Project" },
      { header: "Suite" },
      { header: "Test minutes", align: "right" },
      { header: "Free test minutes" },
    ],
    usage.suites.map((suite) => [
      suite.project
        ? sanitizeTerminalText(suite.project.name)
        : "Other projects",
      suite.suite === null ? "-" : sanitizeTerminalText(suite.suite),
      formatCount(suite.testMinutes),
      suite.freeTestMinutes
        .map(
          ({ reason, testMinutes }) =>
            `${formatCount(testMinutes)} (${FREE_TEST_MINUTES_REASONS[reason]})`,
        )
        .join(", ") || "-",
    ]),
  );
  return [...lines, "", table].join("\n");
}

export function formatMembers(members: TeamMember[]): string {
  if (members.length === 0) {
    return "No members found.";
  }
  return [
    `Members (${members.length})`,
    "",
    ...members.map(
      (member) =>
        `${formatUser(member.user)} [${member.level}] · user ${member.user.id}`,
    ),
  ].join("\n");
}

export function formatMember(member: TeamMember): string {
  return [
    `Member ${formatUser(member.user)}`,
    `Level: ${member.level}`,
    `User ID: ${member.user.id}`,
  ].join("\n");
}

export function formatInvites(invites: TeamInvite[]): string {
  if (invites.length === 0) {
    return "No pending invites found.";
  }
  return [
    `Invites (${invites.length})`,
    "",
    ...invites.map(
      (invite) =>
        `${invite.email} [${invite.level}${invite.expired ? ", expired" : ""}] · ${invite.id} · expires ${invite.expiresAt}`,
    ),
  ].join("\n");
}

export function formatInviteLink(link: InviteLink): string {
  return `Invite link: ${link.inviteLink}`;
}

export function formatDomains(domains: TeamDomain[]): string {
  if (domains.length === 0) {
    return "No email domains found.";
  }
  return [
    `Email domains (${domains.length})`,
    "",
    ...domains.map((domain) => `${domain.domain} · added ${domain.createdAt}`),
  ].join("\n");
}

export function formatDomain(domain: TeamDomain): string {
  return [`Domain ${domain.domain}`, `Added: ${domain.createdAt}`].join("\n");
}

const AUDIT_LOG_SOURCE_LABELS = {
  cli: "the CLI",
  mcp: "MCP",
} satisfies Record<NonNullable<AuditLogEntry["actor"]["source"]>, string>;

/** The client and coding agent an action came through: "via MCP, Claude". */
function formatAuditLogClient(actor: AuditLogEntry["actor"]): string | null {
  const parts = [
    actor.source ? AUDIT_LOG_SOURCE_LABELS[actor.source] : null,
    actor.agent ? formatAgent(actor.agent) : null,
  ].filter(Boolean);
  return parts.length > 0 ? `via ${parts.join(", ")}` : null;
}

export function formatAuditLog(entries: AuditLogEntry[]): string {
  if (entries.length === 0) {
    return "No audit log entries found.";
  }
  return [
    `Audit log (${entries.length})`,
    "",
    ...entries.map((entry) => {
      // Not `sanitizeTerminalText`, which cuts at 200 characters: a settings
      // change lists every setting it changed.
      const description = sanitizeTerminalBlock(entry.description).replace(
        /\s+/g,
        " ",
      );
      return [
        `${entry.date} ${description} [${entry.action}]`,
        formatAuditLogClient(entry.actor),
      ]
        .filter(Boolean)
        .join(" · ");
    }),
  ].join("\n");
}

export function formatContributors(contributors: ProjectContributor[]): string {
  if (contributors.length === 0) {
    return "No contributors found.";
  }
  return [
    `Contributors (${contributors.length})`,
    "",
    ...contributors.map(
      (contributor) =>
        `${formatUser(contributor.user)} [${contributor.level}] · user ${contributor.user.id}`,
    ),
  ].join("\n");
}

export function formatContributor(contributor: ProjectContributor): string {
  return [
    `Contributor ${formatUser(contributor.user)}`,
    `Level: ${contributor.level}`,
    `User ID: ${contributor.user.id}`,
  ].join("\n");
}

export function formatDeployments(deployments: ProjectDeployment[]): string {
  if (deployments.length === 0) {
    return "No deployments found.";
  }
  return [
    `Deployments (${deployments.length})`,
    "",
    ...deployments.flatMap((deployment) => [
      `${deployment.id} [${deployment.status}, ${deployment.environment}${deployment.external ? ", external" : ""}]`,
      `  Branch: ${formatValue(deployment.branch)}`,
      `  Commit: ${formatValue(deployment.commitSha)}`,
      `  Date: ${deployment.createdAt}`,
      `  URL: ${deployment.url}`,
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

export function formatProjectDomain(domain: ProjectDomain): string {
  return `Deployment domain: ${formatValue(domain.domain)}`;
}

function formatTokenExpiration(expireAt: string | null): string {
  if (!expireAt) {
    return "never";
  }
  return Date.parse(expireAt) <= Date.now()
    ? `${expireAt} (expired)`
    : expireAt;
}

/** The details of a project API key, under its title line. */
function formatProjectTokenDetails(token: ProjectToken): string[] {
  return [
    `  Projects: ${formatValue(token.projects.join(", "))}`,
    `  Permissions: ${token.permissions.join(", ")}`,
    `  Created: ${token.createdAt}`,
    `  Expires: ${formatTokenExpiration(token.expireAt)}`,
    `  Last used: ${token.lastUsedAt ?? "never"}`,
  ];
}

// API key names are typed by whoever created them, so they are sanitized like
// any remote text.
export function formatProjectTokens(tokens: ProjectToken[]): string {
  if (tokens.length === 0) {
    return "No API keys found.";
  }
  return [
    `API keys (${tokens.length})`,
    "",
    ...tokens.flatMap((token) => [
      `${sanitizeTerminalText(token.name)} · ${token.id}`,
      ...formatProjectTokenDetails(token),
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

export function formatCreatedProjectToken(token: CreatedProjectToken): string {
  return [
    `Created API key ${sanitizeTerminalText(token.name)} · ${token.id}`,
    ...formatProjectTokenDetails(token),
    "",
    token.token,
    "",
    "Save this API key now: Argos does not store it and will not show it again.",
  ].join("\n");
}

export function formatIgnoredChanges(changes: IgnoredChange[]): string {
  if (changes.length === 0) {
    return "No ignored changes found.";
  }
  return [
    `Ignored changes (${changes.length})`,
    "",
    ...changes.flatMap((change) => [
      change.id,
      `  Snapshot test: ${change.test.name} (${change.test.buildName})`,
      `  Snapshot test ID: ${change.test.id}`,
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

export function formatTests(tests: TestSummary[]): string {
  if (tests.length === 0) {
    return "No snapshot tests found.";
  }
  return [
    `Snapshot tests (${tests.length})`,
    "",
    ...tests.flatMap((test) => [
      `${test.name} (${test.buildName})`,
      `  ID: ${test.id}`,
      `  Flakiness: ${formatFlakiness(test.metrics)}`,
      `  Changes: ${test.metrics.changes} over ${test.metrics.total} builds`,
      ...(test.resolutionStatus !== "unresolved"
        ? [`  Resolution: ${test.resolutionStatus}`]
        : []),
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

export function formatReviewers(data: BuildReviewers): string {
  if (data.reviewers.length === 0) {
    return "No reviewers requested.";
  }
  return [
    `Requested reviewers (${data.reviewers.length})`,
    "",
    ...data.reviewers.map((user) => `${formatUser(user)} · user ${user.id}`),
  ].join("\n");
}

export function formatSubscription(
  subscription: NotificationSubscription,
): string {
  return subscription.subscribed
    ? "Subscribed: you will receive notifications."
    : "Unsubscribed: you will no longer receive notifications.";
}

function formatAutomationState(rule: AutomationRule): string {
  return rule.active ? "active" : "paused";
}

/** A condition without its `not` and `glob` wrappers. */
function formatComparison(
  condition: Exclude<AutomationCondition, { not: unknown } | { glob: unknown }>,
  negative: boolean,
): string {
  if (condition.type === "build-screenshot-count") {
    const comparison = condition.operator === "gt" ? "more than" : "fewer than";
    return `${negative ? "not " : ""}${condition.status} screenshots ${comparison} ${condition.value}`;
  }
  const value =
    typeof condition.value === "boolean"
      ? String(condition.value)
      : sanitizeTerminalText(formatValue(condition.value));
  return `${condition.type} ${negative ? "is not" : "is"} ${value}`;
}

/**
 * One condition on a line, its `not` and `glob` wrappers inline. Branch names
 * and patterns are typed by the rule's author, so they are sanitized.
 */
function formatCondition(condition: AutomationCondition): string {
  const negative = "not" in condition;
  const inner = "not" in condition ? condition.not : condition;
  if ("glob" in inner) {
    return `${inner.glob.type} ${negative ? "does not match" : "matches"} ${sanitizeTerminalText(inner.glob.value)}`;
  }
  return formatComparison(inner, negative);
}

function formatConditionGroup(group: AutomationConditionGroup): string {
  if (group.conditions.length === 0) {
    return "none";
  }
  return group.conditions
    .map(formatCondition)
    .join(group.match === "all" ? " AND " : " OR ");
}

/** A delay or a timeout in the largest unit that divides it: "2 days", "90 min". */
export function formatMinutes(minutes: number): string {
  const plural = (count: number, unit: string) =>
    `${count} ${unit}${count === 1 ? "" : "s"}`;
  if (minutes % (24 * 60) === 0) {
    return plural(minutes / (24 * 60), "day");
  }
  if (minutes % 60 === 0) {
    return plural(minutes / 60, "hour");
  }
  return `${minutes} min`;
}

function formatSchedule(schedule: AutomationSchedule): string {
  const when = {
    daily: "every day",
    weekdays: "every weekday",
    weekly: `every ${schedule.day}`,
  }[schedule.frequency];
  return `${when} at ${schedule.time} (${sanitizeTerminalText(schedule.timeZone)})`;
}

/** An action and what it reaches, by the ids `automation targets` lists. */
function formatAction(action: AutomationAction): string {
  switch (action.type) {
    case "sendSlackMessage":
      return `sendSlackMessage to #${sanitizeTerminalText(action.payload.name).replace(/^#/, "")}`;
    case "sendMsTeamsMessage":
    case "sendDiscordMessage":
      return `${action.type} to channel ${action.payload.webhookId}`;
    case "callWebhook":
      return `callWebhook to webhook ${action.payload.webhookId}`;
    case "requestReview":
      return `requestReview from users ${action.payload.userIds.join(", ")}`;
    case "sendEmail": {
      const recipients = [
        ...(action.payload.userIds.length > 0
          ? [`users ${action.payload.userIds.join(", ")}`]
          : []),
        ...(action.payload.emails ?? []).map(sanitizeTerminalText),
      ];
      return `sendEmail to ${recipients.join(", ")}`;
    }
  }
}

/** A path of steps under its title, the steps indented one level further. */
function formatStepsPath(
  title: string,
  path: { id: string; steps: AutomationStep[] },
  depth: number,
): string[] {
  const indent = "  ".repeat(depth);
  return [
    `${indent}${title} · ${path.id}`,
    ...formatSteps(path.steps, depth + 1),
  ];
}

/** A rule's steps as a tree, each with the id its runs report. */
function formatSteps(steps: AutomationStep[], depth: number): string[] {
  const indent = "  ".repeat(depth);
  if (steps.length === 0) {
    return [`${indent}No steps`];
  }
  return steps.flatMap((step) => {
    switch (step.type) {
      case "action":
        return [`${indent}${formatAction(step.action)} · ${step.id}`];
      case "delay":
        return [`${indent}Delay ${formatMinutes(step.minutes)} · ${step.id}`];
      case "branch":
        return [
          `${indent}Paths · ${step.id}`,
          ...step.paths.flatMap((path) =>
            formatStepsPath(
              `${sanitizeTerminalText(path.name)}, when ${formatConditionGroup(path.when)}`,
              path,
              depth + 1,
            ),
          ),
          ...formatStepsPath("Otherwise", step.otherwise, depth + 1),
        ];
      case "waitForReview":
        return [
          `${indent}Wait for review, up to ${formatMinutes(step.timeoutMinutes)} · ${step.id}`,
          ...formatStepsPath("Approved", step.approved, depth + 1),
          ...formatStepsPath("Rejected", step.rejected, depth + 1),
          ...formatStepsPath("Timed out", step.timedOut, depth + 1),
        ];
    }
  });
}

function formatTrigger(trigger: AutomationRule["graph"]["trigger"]): string {
  return trigger.schedule
    ? `schedule, ${formatSchedule(trigger.schedule)}`
    : trigger.events.join(", ");
}

/** The type of every action in a rule, whatever path it sits on. */
function getActionTypes(steps: AutomationStep[]): AutomationAction["type"][] {
  return steps.flatMap((step) => {
    switch (step.type) {
      case "action":
        return [step.action.type];
      case "delay":
        return [];
      case "branch":
        return [...step.paths, step.otherwise].flatMap((path) =>
          getActionTypes(path.steps),
        );
      case "waitForReview":
        return [step.approved, step.rejected, step.timedOut].flatMap((path) =>
          getActionTypes(path.steps),
        );
    }
  });
}

export function formatAutomationRule(rule: AutomationRule): string {
  const { trigger, steps } = rule.graph;
  return [
    `Rule ${sanitizeTerminalText(rule.name)} [${formatAutomationState(rule)}]`,
    `ID: ${rule.id}`,
    `Trigger: ${formatTrigger(trigger)}`,
    `Conditions: ${formatConditionGroup(trigger.when)}`,
    "Steps:",
    ...formatSteps(steps, 1),
    `Updated: ${rule.updatedAt}`,
  ].join("\n");
}

export function formatAutomationRules(rules: AutomationRule[]): string {
  if (rules.length === 0) {
    return "No automation rules found.";
  }
  return [
    `Automation rules (${rules.length})`,
    "",
    ...rules.flatMap((rule) => [
      `${sanitizeTerminalText(rule.name)} [${formatAutomationState(rule)}]`,
      `  ID: ${rule.id}`,
      `  Trigger: ${formatTrigger(rule.graph.trigger)}`,
      `  Actions: ${[...new Set(getActionTypes(rule.graph.steps))].join(", ") || "none"}`,
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

/** The action runs of a run, one per line, with why one failed. */
function formatActionRun(actionRun: AutomationActionRun): string {
  const step = actionRun.stepId ? ` · ${actionRun.stepId}` : "";
  const failure = actionRun.failureReason
    ? `: ${sanitizeTerminalText(actionRun.failureReason)}`
    : "";
  return `${actionRun.action} [${actionRun.status}]${step}${failure}`;
}

export function formatAutomationRuns(runs: AutomationRun[]): string {
  if (runs.length === 0) {
    return "No runs found.";
  }
  return [
    `Runs (${runs.length})`,
    "",
    ...runs.flatMap((run) => [
      `${run.id} [${run.status}] ${run.event}${run.buildNumber === null ? "" : ` · build ${run.buildNumber}`}`,
      ...(run.visitedNodeIds && run.visitedNodeIds.length > 0
        ? [`  Path: ${run.visitedNodeIds.join(" > ")}`]
        : []),
      ...(run.status === "waiting" && run.waitStepId
        ? [
            `  Waiting at: ${run.waitStepId} until ${formatValue(run.waitUntil)}`,
          ]
        : []),
      ...(run.cancelReason
        ? [
            `  Cancelled: ${run.cancelReason}${run.waitStepId ? ` at ${run.waitStepId}` : ""}`,
          ]
        : []),
      ...run.actionRuns.map((actionRun) => `  ${formatActionRun(actionRun)}`),
      `  Created: ${run.createdAt}`,
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

/** A titled list of targets, or the title alone with "none". */
function formatTargetList(title: string, lines: string[]): string[] {
  return lines.length > 0
    ? [`${title} (${lines.length})`, ...lines.map((line) => `  ${line}`)]
    : [`${title}: none`];
}

function formatSlackTarget(slack: AutomationActionTargets["slack"]): string {
  if (!slack) {
    return "Slack: not connected. Connect it in team settings.";
  }
  const workspace = sanitizeTerminalText(slack.workspace);
  return slack.upToDate
    ? `Slack: ${workspace}`
    : `Slack: ${workspace}, missing permissions. Connect it again in team settings.`;
}

/**
 * What a project's automation actions can reach. Channel and webhook names are
 * typed by the team, so they are sanitized.
 */
export function formatAutomationActionTargets(
  targets: AutomationActionTargets,
): string {
  const channel = ({ id, name }: { id: string; name: string }) =>
    `${sanitizeTerminalText(name)} · ${id}`;
  return [
    formatSlackTarget(targets.slack),
    ...formatTargetList(
      "Microsoft Teams channels",
      targets.msTeamsChannels.map(channel),
    ),
    ...formatTargetList(
      "Discord channels",
      targets.discordChannels.map(channel),
    ),
    ...(targets.webhooks
      ? formatTargetList(
          "Webhooks",
          targets.webhooks.map(
            (webhook) => `${sanitizeTerminalText(webhook.url)} · ${webhook.id}`,
          ),
        )
      : ["Webhooks: only the team's administrators can see them"]),
    ...formatTargetList(
      "Members",
      targets.members.map((user) => `${formatUser(user)} · ${user.id}`),
    ),
    ...formatTargetList(
      "Email addresses",
      targets.emailAddresses.map(
        (address) =>
          `${sanitizeTerminalText(address.email)} [${address.status}]`,
      ),
    ),
  ].join("\n");
}

export function formatAutomationTest(test: AutomationTest): string {
  return test.buildNumber === null
    ? `Test sent for ${test.event}, with the project's recent activity.`
    : `Test sent for ${test.event}, about build ${test.buildNumber}.`;
}

export function formatAutomationEmailAddress(
  address: AutomationEmailAddress,
): string {
  return `Confirmation email sent to ${sanitizeTerminalText(address.email)} [${address.status}]. Argos emails it once it confirms.`;
}

function formatWebhookProjects(projects: Webhook["projects"]): string {
  return projects
    ? formatValue(projects.join(", "))
    : "all, including future ones";
}

/** The details of a webhook, under its title line. */
function formatWebhookDetails(webhook: Webhook): string[] {
  return [
    `Events: ${webhook.events.join(", ")}`,
    `Projects: ${formatWebhookProjects(webhook.projects)}`,
    `Created: ${webhook.createdAt}`,
  ];
}

// Webhook URLs are typed by whoever created the webhook, so they are sanitized
// like any remote text.
export function formatWebhook(webhook: Webhook): string {
  return [
    `Webhook ${webhook.id}`,
    `URL: ${sanitizeTerminalText(webhook.url)}`,
    ...formatWebhookDetails(webhook),
  ].join("\n");
}

export function formatWebhooks(webhooks: Webhook[]): string {
  if (webhooks.length === 0) {
    return "No webhooks found.";
  }
  return [
    `Webhooks (${webhooks.length})`,
    "",
    ...webhooks.flatMap((webhook) => [
      `${sanitizeTerminalText(webhook.url)} · ${webhook.id}`,
      ...formatWebhookDetails(webhook).map((line) => `  ${line}`),
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

export function formatCreatedWebhook(webhook: CreatedWebhook): string {
  return [
    `Created webhook ${webhook.id}`,
    `URL: ${sanitizeTerminalText(webhook.url)}`,
    ...formatWebhookDetails(webhook),
    "",
    webhook.secret,
    "",
    "Save this signing secret now: Argos will not show it again. Use it to verify the webhook-signature header of each request.",
  ].join("\n");
}

/** What the latest attempt got back, e.g. `HTTP 500 in 120 ms`. */
function formatDeliveryResponse(delivery: WebhookDelivery): string {
  if (delivery.responseStatus === null) {
    return delivery.durationMs === null
      ? "none"
      : `none after ${delivery.durationMs} ms`;
  }
  return delivery.durationMs === null
    ? `HTTP ${delivery.responseStatus}`
    : `HTTP ${delivery.responseStatus} in ${delivery.durationMs} ms`;
}

/**
 * The details of a delivery, under its title line. The failure reason can quote
 * what the endpoint answered, so it is sanitized like any remote text.
 */
function formatDeliveryDetails(delivery: WebhookDelivery): string[] {
  const lines = [
    `Event: ${delivery.eventType} · ${delivery.eventId}`,
    `Attempts: ${delivery.attempts}`,
  ];
  if (delivery.attemptedAt) {
    lines.push(
      `Last attempt: ${delivery.attemptedAt}`,
      `Response: ${formatDeliveryResponse(delivery)}`,
    );
  } else {
    lines.push("Last attempt: none yet");
  }
  if (delivery.failureReason) {
    lines.push(`Failure: ${sanitizeTerminalText(delivery.failureReason)}`);
  }
  lines.push(`Created: ${delivery.createdAt}`);
  return lines;
}

export function formatWebhookDeliveries(deliveries: WebhookDelivery[]): string {
  if (deliveries.length === 0) {
    return "No deliveries found.";
  }
  return [
    `Deliveries (${deliveries.length})`,
    "",
    ...deliveries.flatMap((delivery) => [
      `${delivery.id} [${delivery.status}]`,
      ...formatDeliveryDetails(delivery).map((line) => `  ${line}`),
      "",
    ]),
  ]
    .slice(0, -1)
    .join("\n");
}

/**
 * Format a delivery with the request Argos sent and the start of the response it
 * got. Both carry text Argos did not author (branch names, whatever the endpoint
 * answered), so they are sanitized, keeping their lines.
 */
export function formatWebhookDelivery(delivery: WebhookDeliveryDetail): string {
  const responseBody = sanitizeTerminalBlock(delivery.responseBody);
  return [
    `Delivery ${delivery.id} [${delivery.status}]`,
    ...formatDeliveryDetails(delivery),
    "",
    "Request body:",
    indent(sanitizeTerminalBlock(JSON.stringify(delivery.event, null, 2))),
    "",
    responseBody
      ? `Response body:\n${indent(responseBody)}`
      : "Response body: none",
  ].join("\n");
}

export function formatResentWebhookDelivery(delivery: WebhookDelivery): string {
  return [
    `Resent as delivery ${delivery.id} [${delivery.status}]`,
    ...formatDeliveryDetails(delivery),
  ].join("\n");
}

/** Format bytes the way a file listing does. */
function formatMediaSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} KB`;
  }
  const mb = kb / 1024;
  return mb < 10 ? `${mb.toFixed(1)} MB` : `${Math.round(mb)} MB`;
}

/** Content type, size, dimensions — the same middle line everywhere media prints. */
function formatMediaDetails(media: Media | MediaVersion): string {
  return [
    media.contentType,
    formatMediaSize(media.sizeBytes),
    media.width && media.height ? `${media.width}x${media.height}` : null,
  ]
    .filter((part): part is string => Boolean(part))
    .join(" · ");
}

/**
 * Where a media stands: attached to a pull request and listed in its comment, or
 * waiting on one to open for its branch.
 */
function formatMediaStage(media: Media): string {
  if (media.stage === "published") {
    return media.prNumber ? `published to PR #${media.prNumber}` : "published";
  }
  return media.branch ? `staged on ${media.branch}` : "staged";
}

/**
 * Format one media.
 *
 * The Markdown embed comes last and on its own line: it is what a caller copies,
 * and burying it between fields makes it harder to select.
 */
export function formatMedia(media: Media): string {
  return [
    media.state ? `${media.name} (${media.state})` : media.name,
    `  ID: ${media.id}`,
    `  ${formatMediaStage(media)}`,
    `  ${formatMediaDetails(media)} · ${media.visibility} · ${media.status}`,
    // Only worth a line once there is history: a first upload is version 1, and
    // saying so on every line is noise. Not "x of y" — `version` counts every
    // version created, `versionCount` only the ones whose bytes landed, so an
    // abandoned upload in between makes the two disagree.
    media.versionCount > 1
      ? `  Version: ${media.version} (${media.versionCount} uploaded)`
      : null,
    media.description ? `  Description: ${media.description}` : null,
    media.expiresAt ? `  Expires: ${media.expiresAt}` : null,
    `  URL: ${media.url}`,
    `  File: ${media.fileUrl}`,
    `  Markdown: ${media.markdown}`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

export function formatMediaList(list: Media[]): string {
  if (list.length === 0) {
    return "No media found.";
  }
  return [`Media (${list.length})`, "", ...list.map(formatMedia)].join("\n");
}

/**
 * Format a media's versions.
 *
 * The id leads each entry because that is what this listing is for: a comment
 * records the `mediaVersionId` its author was looking at, and matching it here is
 * how feedback written on an earlier upload gets read against the right file.
 */
export function formatMediaVersions(versions: MediaVersion[]): string {
  if (versions.length === 0) {
    return "No versions found.";
  }
  return [
    `Versions (${versions.length})`,
    "",
    ...versions.flatMap((version) => [
      `#${version.number} · ${formatMediaDetails(version)} · ${version.createdAt}`,
      `  ID: ${version.id}`,
      `  File: ${version.fileUrl}`,
      version.expiresAt ? `  Expires: ${version.expiresAt}` : null,
      "",
    ]),
  ]
    .filter((line): line is string => line !== null)
    .slice(0, -1)
    .join("\n");
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;

/**
 * A duration the way the Argos app writes it: "850ms", "3.2s", "42s", "1m 32s",
 * "2h 5m". A negative one, such as the time balancing cost, keeps its sign, and
 * `null` reads `-`.
 */
export function formatDuration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) {
    return "-";
  }
  const total = Math.round(Math.abs(ms));
  const sign = ms < 0 && total > 0 ? "-" : "";
  if (total > 0 && total < MS_PER_SECOND) {
    return `${sign}${total}ms`;
  }
  if (total < 10 * MS_PER_SECOND) {
    // Drop a trailing ".0" so whole seconds read as "3s", not "3.0s".
    return `${sign}${Number((total / MS_PER_SECOND).toFixed(1))}s`;
  }
  if (total < MS_PER_MINUTE) {
    return `${sign}${Math.round(total / MS_PER_SECOND)}s`;
  }
  if (total < MS_PER_HOUR) {
    const minutes = Math.floor(total / MS_PER_MINUTE);
    const seconds = Math.round((total % MS_PER_MINUTE) / MS_PER_SECOND);
    // Rounding can land on a full minute; carry it instead of showing "60s".
    return seconds === 60 || seconds === 0
      ? `${sign}${seconds === 60 ? minutes + 1 : minutes}m`
      : `${sign}${minutes}m ${seconds}s`;
  }
  const hours = Math.floor(total / MS_PER_HOUR);
  const minutes = Math.round((total % MS_PER_HOUR) / MS_PER_MINUTE);
  return minutes === 60 || minutes === 0
    ? `${sign}${minutes === 60 ? hours + 1 : hours}h`
    : `${sign}${hours}h ${minutes}m`;
}

/**
 * A share from 0 to 1 as a percentage with two significant digits, as the app
 * shows rates: a rare flake reads "0.26%", not "0%".
 */
function formatPercent(
  ratio: number | null | undefined,
  significantDigits = 2,
): string {
  if (ratio === null || ratio === undefined) {
    return "-";
  }
  return ratio.toLocaleString("en-US", {
    style: "percent",
    maximumSignificantDigits: significantDigits,
  });
}

function formatCount(count: number): string {
  return count.toLocaleString("en-US");
}

/** "1 run", "3 runs". */
function formatRuns(count: number, noun = "run"): string {
  return `${formatCount(count)} ${noun}${count === 1 ? "" : "s"}`;
}

/** An instant to the minute, in UTC: "2026-12-18 14:02". */
function formatUtcMinute(iso: string): string {
  return new Date(iso).toISOString().slice(0, 16).replace("T", " ");
}

/** A commit SHA cut to the length Git shows. */
function formatShortSha(sha: string): string {
  return sha.slice(0, 7);
}

type TableColumn = { header: string; align?: "left" | "right" };

/**
 * Lay rows out in aligned columns under a header. The last column is not padded,
 * so put the one of variable length, such as a test name, last.
 */
export function formatTable(columns: TableColumn[], rows: string[][]): string {
  const widths = columns.map((column, index) =>
    Math.max(column.header.length, ...rows.map((row) => row[index]!.length)),
  );
  const formatRow = (cells: string[]) =>
    cells
      .map((cell, index) =>
        columns[index]!.align === "right"
          ? cell.padStart(widths[index]!)
          : cell.padEnd(widths[index]!),
      )
      .join("  ")
      .trimEnd();
  return [
    formatRow(columns.map((column) => column.header)),
    ...rows.map(formatRow),
  ].join("\n");
}

/**
 * Below this, the time balancing saves a run is noise: the app shows "No change".
 * See `MIN_SAVING_PER_RUN_MS` in the Argos app.
 */
const MIN_SAVING_PER_RUN_MS = 1000;

/** The runners Argos balances the shards of. */
const BALANCING_FRAMEWORKS = new Set(["playwright", "vitest"]);

/** The time balancing saves a median run of the suite, `null` when unknown. */
function getSavingPerRunMs(suite: TestSuiteInsights): number | null {
  const runs = suite.balancedRuns;
  if (!runs) {
    return null;
  }
  const savingMs = runs.durationWithoutBalancingMs - runs.durationMs;
  return Math.abs(savingMs) < MIN_SAVING_PER_RUN_MS ? 0 : savingMs;
}

/**
 * What balancing would save a run of a suite that doesn't balance, as the app
 * offers it: `null` when the suite balances, or when the saving is negligible.
 */
function getPotentialSavingPerRunMs(suite: TestSuiteInsights): number | null {
  if (
    suite.balanced ||
    suite.potentialSavingRunCount === 0 ||
    !BALANCING_FRAMEWORKS.has(suite.framework)
  ) {
    return null;
  }
  const perRunMs = suite.potentialSavingMs / suite.potentialSavingRunCount;
  return perRunMs < MIN_SAVING_PER_RUN_MS ? null : perRunMs;
}

/** What balancing does to a suite, or would do, in a sentence. */
function formatSuiteBalancing(suite: TestSuiteInsights): string | null {
  const name = sanitizeTerminalText(suite.name);
  const runs = suite.balancedRuns;
  if (runs) {
    const since = suite.balancedSince
      ? ` since ${suite.balancedSince.slice(0, 10)}`
      : "";
    const before = suite.runsBeforeBalancing
      ? ` Before, the median of ${formatRuns(suite.runsBeforeBalancing.count)} was ${formatDuration(suite.runsBeforeBalancing.durationMs)}.`
      : "";
    return `${name} balances its shards${since}: the median of ${formatRuns(runs.count, "balanced run")} is ${formatDuration(runs.durationMs)}, against ${formatDuration(runs.durationWithoutBalancingMs)} without balancing (estimate).${before}`;
  }
  if (suite.balanced) {
    return `${name} balances only some of its shards: no estimate of what it saves until a run balances every shard.`;
  }
  const perRunMs = getPotentialSavingPerRunMs(suite);
  if (perRunMs === null) {
    return null;
  }
  return `${name} doesn't balance its shards: balancing would save about ${formatDuration(perRunMs)} a run, up to ${formatDuration(suite.potentialSavingMs)} across ${formatRuns(suite.potentialSavingRunCount)}. Add \`balancing: true\` to the Argos reporter and keep running shards with --shard.`;
}

/**
 * A project's test insights: a row per suite with the figures at the top of the
 * Test insights page, then what balancing saves each suite, or would save it.
 */
export function formatTestInsights(
  insights: TestInsights,
  context: { project: string; timeZone: string; suite?: string | undefined },
): string {
  const { suites } = insights;
  const header = [
    `Test insights for ${context.project}`,
    `Last 30 days, today included. Days and months start in ${context.timeZone}.`,
  ];
  if (suites.length === 0) {
    return [
      ...header,
      "",
      context.suite
        ? `No runs of the suite "${sanitizeTerminalText(context.suite)}" in the last 30 days.`
        : "No Playwright or Vitest runs in the last 30 days. Upload test reports from CI to see them.",
    ].join("\n");
  }
  const table = formatTable(
    [
      { header: "Suite" },
      { header: "Runner" },
      { header: "Runs", align: "right" },
      { header: "Median run", align: "right" },
      { header: "Saved per run", align: "right" },
      { header: "Saved this month", align: "right" },
      { header: "Flaky rate", align: "right" },
    ],
    suites.map((suite) => {
      const savingMs = getSavingPerRunMs(suite);
      return [
        sanitizeTerminalText(suite.name),
        sanitizeTerminalText(suite.framework),
        formatCount(suite.runCount),
        formatDuration(suite.medianDurationMs),
        savingMs === 0 ? "no change" : formatDuration(savingMs),
        suite.balanced ? formatDuration(suite.savedThisMonthMs) : "-",
        suite.testCount > 0
          ? formatPercent(suite.flakyTestCount / suite.testCount)
          : "-",
      ];
    }),
  );
  const notes = suites
    .map(formatSuiteBalancing)
    .filter((note): note is string => note !== null);
  return [
    ...header,
    "",
    table,
    ...(notes.length > 0 ? ["", ...notes] : []),
  ].join("\n");
}

/** What balancing saved a run, or would have saved it. */
function formatRunSaving(run: TestRun): string {
  if (run.balancingSavingMs === null) {
    return "-";
  }
  return run.balancing === "off"
    ? `would save ${formatDuration(run.balancingSavingMs)}`
    : formatDuration(run.balancingSavingMs);
}

/** The tests a run's shards left out or ran twice, which skew its duration. */
function formatRunIssues(run: TestRun): string {
  return [
    run.unrunTestCount ? `${formatCount(run.unrunTestCount)} left out` : null,
    run.duplicateTestCount
      ? `${formatCount(run.duplicateTestCount)} ran twice`
      : null,
  ]
    .filter(Boolean)
    .join(", ");
}

export function formatTestRuns(runs: TestRun[]): string {
  if (runs.length === 0) {
    return "No test runs found.";
  }
  const showsIssues = runs.some((run) => formatRunIssues(run) !== "");
  const table = formatTable(
    [
      { header: "Date (UTC)" },
      { header: "Suite" },
      { header: "Branch" },
      { header: "Commit" },
      { header: "Shards", align: "right" },
      { header: "Duration", align: "right" },
      { header: "Fastest shard", align: "right" },
      { header: "Balancing" },
      { header: "Time saved", align: "right" },
      ...(showsIssues ? [{ header: "Tests" }] : []),
    ],
    runs.map((run) => [
      formatUtcMinute(run.createdAt),
      sanitizeTerminalText(run.suite),
      sanitizeTerminalText(run.branch),
      formatShortSha(run.commit),
      formatCount(run.shardCount),
      formatDuration(run.durationMs),
      formatDuration(run.fastestShardMs),
      run.balancing ?? "-",
      formatRunSaving(run),
      ...(showsIssues ? [formatRunIssues(run)] : []),
    ]),
  );
  return [`Test runs (${runs.length})`, "", table].join("\n");
}

/**
 * Which test it is: its file, describe blocks and title, then the Playwright or
 * Vitest project it runs in. A test file is its path alone.
 */
function formatTestCaseLabel(testCase: {
  file: string;
  titlePath: string[];
  variant: string | null;
}): string {
  const label = [testCase.file, ...testCase.titlePath]
    .map(sanitizeTerminalText)
    .join(" › ");
  return testCase.variant
    ? `${label} [${sanitizeTerminalText(testCase.variant)}]`
    : label;
}

/** Below this, a change of duration is more likely noise than a trend. */
const MIN_DURATION_CHANGE = 0.05;

function formatDurationChange(change: number | null): string {
  if (change === null) {
    return "-";
  }
  if (Math.abs(change) < MIN_DURATION_CHANGE) {
    return "stable";
  }
  const percent = Math.abs(change).toLocaleString("en-US", {
    style: "percent",
  });
  return `${percent} ${change > 0 ? "slower" : "faster"}`;
}

/** "3 of 120". */
function formatCountOfRuns(count: number, runCount: number): string {
  return `${formatCount(count)} of ${formatCount(runCount)}`;
}

const RANKINGS: Record<
  TestCaseRankingName,
  {
    title: string;
    noun: string;
    empty: string;
    columns: TableColumn[];
    cells: (testCase: RankedTestCase) => string[];
  }
> = {
  "slowest-files": {
    title: "Slowest files",
    noun: "File",
    empty:
      "No durations yet: files are ranked once their tests pass on their first attempt.",
    columns: [
      { header: "Mean duration", align: "right" },
      { header: "Trend (7d)" },
      { header: "Runs", align: "right" },
    ],
    cells: (testCase) => [
      formatDuration(testCase.meanDurationMs),
      formatDurationChange(testCase.durationChange),
      formatCount(testCase.runCount),
    ],
  },
  "slowest-tests": {
    title: "Slowest tests",
    noun: "Test",
    empty:
      "No durations yet: tests are ranked once they pass on their first attempt.",
    columns: [
      { header: "Mean duration", align: "right" },
      { header: "Trend (7d)" },
      { header: "Runs", align: "right" },
    ],
    cells: (testCase) => [
      formatDuration(testCase.meanDurationMs),
      formatDurationChange(testCase.durationChange),
      formatCount(testCase.runCount),
    ],
  },
  flaky: {
    title: "Flaky tests",
    noun: "Test",
    empty: "No flaky tests: no test passed on a retry in the last 30 days.",
    columns: [
      { header: "Flaky runs", align: "right" },
      { header: "Flaky rate", align: "right" },
      { header: "Last flaky" },
    ],
    cells: (testCase) => [
      formatCountOfRuns(testCase.flakyCount, testCase.runCount),
      formatPercent(testCase.flakyRate),
      formatValue(testCase.lastFlakyOn),
    ],
  },
  failing: {
    title: "Failing tests",
    noun: "Test",
    empty: "No failing tests: no test failed in the last 30 days.",
    columns: [
      { header: "Failed runs", align: "right" },
      { header: "Failure rate", align: "right" },
      { header: "Last failed" },
    ],
    cells: (testCase) => [
      formatCountOfRuns(testCase.failedCount, testCase.runCount),
      formatPercent(testCase.failureRate),
      formatValue(testCase.lastFailedOn),
    ],
  },
};

/** A ranking of the Test insights page, as a table. */
export function formatTestCaseRanking(
  ranking: TestCaseRanking,
  name: TestCaseRankingName,
): string {
  const { title, noun, empty, columns, cells } = RANKINGS[name];
  if (ranking.testCases.length === 0) {
    return empty;
  }
  const shown = ranking.testCases.length;
  const lines = [`${title} (${formatCount(ranking.totalCount)}), last 30 days`];
  if (ranking.totalCount > shown) {
    lines.push(
      `Showing the first ${formatCount(shown)} of ${formatCount(ranking.totalCount)}.`,
    );
  }
  const table = formatTable(
    [{ header: "ID" }, ...columns, { header: noun }],
    ranking.testCases.map((testCase) => [
      testCase.id,
      ...cells(testCase),
      formatTestCaseLabel(testCase),
    ]),
  );
  return [...lines, "", table].join("\n");
}

export function formatTestCaseVariants(variants: string[]): string {
  if (variants.length === 0) {
    return "No variants: no test ran in a Playwright or Vitest project in the last 30 days.";
  }
  return [
    `Variants (${variants.length})`,
    "",
    ...variants.map(sanitizeTerminalText),
  ].join("\n");
}

/** The days a test's history shows before pointing at `--json`. */
const SHOWN_DAY_COUNT = 14;

/** The days a test ran, newest first, up to {@link SHOWN_DAY_COUNT}. */
function formatTestCaseDays(days: TestCaseDetails["days"]): string[] {
  const daysWithRuns = days.filter((day) => day.runCount > 0).reverse();
  if (daysWithRuns.length === 0) {
    return [];
  }
  const shown = daysWithRuns.slice(0, SHOWN_DAY_COUNT);
  const title =
    shown.length < daysWithRuns.length
      ? `Days with runs, newest first (${shown.length} of ${daysWithRuns.length}, --json has every day)`
      : "Days with runs, newest first";
  return [
    "",
    title,
    formatTable(
      [
        { header: "Date (UTC)" },
        { header: "Runs", align: "right" },
        { header: "Passed", align: "right" },
        { header: "Flaky", align: "right" },
        { header: "Failed", align: "right" },
        { header: "Mean duration", align: "right" },
      ],
      shown.map((day) => [
        day.date,
        formatCount(day.runCount),
        formatCount(day.passedCount),
        formatCount(day.flakyCount),
        formatCount(day.failedCount),
        formatDuration(day.meanDurationMs),
      ]),
    ),
  ];
}

/** A test and its figures over the last 90 days, as its page shows them. */
export function formatTestCase(testCase: TestCaseDetails): string {
  const isFile = testCase.titlePath.length === 0;
  const lines = [
    isFile ? `Test file ${testCase.id}` : `Test ${testCase.id}`,
    `File: ${sanitizeTerminalText(testCase.file)}`,
  ];
  if (!isFile) {
    lines.push(
      `Title: ${testCase.titlePath.map(sanitizeTerminalText).join(" › ")}`,
    );
  }
  lines.push(
    `Variant: ${formatValue(testCase.variant && sanitizeTerminalText(testCase.variant))}`,
    `Suites: ${formatValue(testCase.suites.map(sanitizeTerminalText).join(", "))}`,
    "",
    "Last 90 days",
    `Runs: ${formatCount(testCase.runCount)}`,
    `Mean duration: ${formatDuration(testCase.meanDurationMs)} (runs that passed on their first attempt)`,
    `Flaky rate: ${formatPercent(testCase.flakyRate)} (${formatRuns(testCase.flakyCount)} passed on a retry)`,
    `Failure rate: ${formatPercent(testCase.failureRate)} (${formatRuns(testCase.failedCount)} failed on every attempt)`,
    ...formatTestCaseDays(testCase.days),
    "",
    `URL: ${testCase.url}`,
  );
  return lines.join("\n");
}

/** The CI run a test ran in: its ID, and the attempt when it was retried. */
function formatCiRun(run: {
  runId: string | null;
  runAttempt: number | null;
}): string {
  if (!run.runId) {
    return "-";
  }
  const runId = sanitizeTerminalText(run.runId);
  return run.runAttempt && run.runAttempt > 1
    ? `${runId} (attempt ${run.runAttempt})`
    : runId;
}

export function formatTestCaseRuns(runs: TestCaseRun[]): string {
  if (runs.length === 0) {
    return "No runs found.";
  }
  const table = formatTable(
    [
      { header: "Date (UTC)" },
      { header: "Result" },
      { header: "Duration", align: "right" },
      { header: "Attempts", align: "right" },
      { header: "Suite" },
      { header: "Branch" },
      { header: "Commit" },
      { header: "CI run" },
    ],
    runs.map((run) => [
      formatUtcMinute(run.createdAt),
      run.result,
      run.result === "skipped" ? "-" : formatDuration(run.durationMs),
      formatCount(run.attempts),
      sanitizeTerminalText(run.suite),
      sanitizeTerminalText(run.branch),
      formatShortSha(run.commit),
      formatCiRun(run),
    ]),
  );
  return [`Runs (${runs.length})`, "", table].join("\n");
}

/**
 * Format documentation search results, best match first. Titles and excerpts
 * come from the docs host, so they are sanitized before reaching the terminal,
 * which also cuts the excerpt down to a single line. URLs were normalized when
 * the results were parsed.
 */
export function formatDocsSearchResults(
  results: DocsSearchResult[],
  query: string,
): string {
  if (results.length === 0) {
    return `No documentation found for "${sanitizeTerminalText(query)}".`;
  }
  return results
    .flatMap((result, index) => [
      `${index + 1}. ${sanitizeTerminalText(result.title)}`,
      `  ${result.url}`,
      result.excerpt ? `  ${sanitizeTerminalText(result.excerpt)}` : null,
      "",
    ])
    .filter((line): line is string => line !== null)
    .slice(0, -1)
    .join("\n");
}
