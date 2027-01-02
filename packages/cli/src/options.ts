import { DIFF_PRESETS, parseDiff, type DiffConfig } from "@argos-ci/core";
import { InvalidArgumentError, Option } from "commander";
import { fail } from "./lib/cli-error";

export type ParallelNonceOption = { parallelNonce?: string | undefined };
export const parallelNonceOption = new Option(
  "--parallel-nonce <string>",
  "A unique ID for this parallel build",
);

export type TokenOption = { token?: string | undefined };
export const tokenOption = new Option(
  "--token <token>",
  "Argos project token or personal access token",
);

export type ProjectOption = { project?: string | undefined };
export const projectOption = new Option(
  "--project <slug>",
  "Project in owner/project format. Also ARGOS_PROJECT. Required when the token is linked to several projects; also disambiguates tokenless authentication when several projects are linked to the same repository",
);

export type BuildNameOption = { buildName?: string | undefined };
export const buildNameOption = new Option(
  "--build-name <string>",
  "Name of the build, in case you want to run multiple Argos builds in a single CI job",
);

export type AccountOption = { account?: string | undefined };
export const accountOption = new Option(
  "--account <slug>",
  "Slug of the account (personal or team) that will own the project",
);

export const accountSlugOption = new Option(
  "--account <slug>",
  "Slug of the account (personal or team) to act on. Also ARGOS_ACCOUNT",
);

export type JsonOption = { json?: boolean | undefined };
export const jsonOption = new Option(
  "--json",
  "Output machine-readable JSON instead of human-readable text",
);

export type ProjectPathOption = { project?: string | undefined };
export const projectPathOption = new Option(
  "--project <owner/project>",
  "Project the build belongs to, in owner/project format. Also ARGOS_PROJECT. Required with a build number, not with a build URL",
);

export const changeProjectPathOption = new Option(
  "--project <owner/project>",
  "Project the change belongs to, in owner/project format. Also ARGOS_PROJECT",
);

export const testProjectPathOption = new Option(
  "--project <owner/project>",
  "Project the snapshot test belongs to, in owner/project format. Also ARGOS_PROJECT. Optional with a project token linked to a single project, which already identifies it",
);

export const buildProjectPathOption = new Option(
  "--project <owner/project>",
  "Project the builds belong to, in owner/project format. Also ARGOS_PROJECT. Optional with a project token linked to a single project, which already identifies it",
);

export const mediaProjectPathOption = new Option(
  "--project <owner/project>",
  "Project the media belongs to, in owner/project format. Also ARGOS_PROJECT. Optional with a project token linked to a single project, which already identifies it",
);

export const testInsightsProjectPathOption = new Option(
  "--project <owner/project>",
  "Project to read, in owner/project format. Also ARGOS_PROJECT. Optional with a project token linked to a single project, which already identifies it",
);

export type SuiteOption = { suite?: string | undefined };
export const suiteOption = new Option(
  "--suite <name>",
  "Restrict to one suite, by the name its test reports give it",
);

export const managedProjectPathOption = new Option(
  "--project <owner/project>",
  "Project to act on, in owner/project format. Also ARGOS_PROJECT",
);

/** Default number of items a paginated command fetches. */
export const DEFAULT_LIMIT = 100;

export type LimitOption = { limit: string };
export const limitOption = new Option(
  "--limit <number>",
  "Maximum number of items to fetch, following pagination as needed",
).default(String(DEFAULT_LIMIT));

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Parse the value of `--<option>` into a positive integer, or abort. */
export function toPositiveInteger(value: string, option: string): number {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    fail(`--${option} must be a positive integer, received "${value}".`);
  }
  return number;
}

/** Coerce the value of `--<option>` into an ISO 8601 datetime, or abort. */
export function toIsoOrFail(value: string, option: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    fail(`Invalid --${option} value: "${value}". Use an ISO 8601 datetime.`);
  }
  return date.toISOString();
}

/**
 * Parse a `--limit` value into a positive integer, or abort. Pass `max` when
 * the source caps how many items it can return.
 */
export function toLimit(
  value: string,
  { max = Infinity }: { max?: number } = {},
): number {
  const limit = toPositiveInteger(value, "limit");
  if (limit > max) {
    fail(`--limit must be at most ${max}, received "${value}".`);
  }
  return limit;
}

/** Parse a `--pr` value into a pull request number, or abort. */
export function toPrNumber(value: string): number {
  return toPositiveInteger(value, "pr");
}

/** API values accepted by the `metricsPeriod` query parameter. */
export type MetricsPeriod =
  | "LAST_24_HOURS"
  | "LAST_3_DAYS"
  | "LAST_7_DAYS"
  | "LAST_30_DAYS"
  | "LAST_90_DAYS";

const METRICS_PERIOD_BY_CHOICE = {
  "24h": "LAST_24_HOURS",
  "3d": "LAST_3_DAYS",
  "7d": "LAST_7_DAYS",
  "30d": "LAST_30_DAYS",
  "90d": "LAST_90_DAYS",
} as const satisfies Record<string, MetricsPeriod>;

export type MetricsPeriodOption = { metricsPeriod: string };
export const metricsPeriodOption = new Option(
  "--metrics-period <period>",
  "Window over which flakiness metrics are computed",
)
  .choices(Object.keys(METRICS_PERIOD_BY_CHOICE))
  .default("7d");

/** Map a `--metrics-period` choice to the value the API expects. */
export function toMetricsPeriod(choice: string): MetricsPeriod {
  return (
    METRICS_PERIOD_BY_CHOICE[choice as keyof typeof METRICS_PERIOD_BY_CHOICE] ??
    "LAST_7_DAYS"
  );
}

/** Screenshots a directory is searched for, unless `--files` says otherwise. */
export const DEFAULT_SCREENSHOT_FILES = "**/*.{png,jpg,jpeg}";

export const ignoreOption = new Option(
  "-i, --ignore <patterns...>",
  'One or more globs matching image file paths to ignore (ex: "**/diff.png" "**/tmp/**")',
);

/**
 * Read `--diff`, failing before the command starts when it is invalid.
 */
export function parseDiffArgument(value: string): DiffConfig {
  try {
    return parseDiff(value);
  } catch (error) {
    throw new InvalidArgumentError(
      error instanceof Error ? error.message : String(error),
    );
  }
}

/** The `--diff` option, with what applies when it is not given. */
export function createDiffOption(fallback: string): Option {
  return new Option(
    "--diff <preset|json>",
    `How screenshots are compared with their baseline, unless one sets its own: a preset (${DIFF_PRESETS.join(", ")}) or custom detectors as JSON.\n${fallback}`,
  ).argParser(parseDiffArgument);
}
