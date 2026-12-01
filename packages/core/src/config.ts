import convict from "convict";
import { parseDiff, validateDiff, type DiffConfig } from "@argos-ci/util";
import { getCiEnvironment } from "./ci-environment";

const mustBeApiBaseUrl = (value: any) => {
  const URL_REGEX =
    /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)/;

  if (!URL_REGEX.test(value)) {
    throw new Error("Invalid Argos API base URL");
  }
};

const mustBeCommit = (value: any) => {
  const SHA1_REGEX = /^[0-9a-f]{40}$/;

  if (!SHA1_REGEX.test(value)) {
    const SHA1_SHORT_REGEX = /^[0-9a-f]{7}$/;
    if (SHA1_SHORT_REGEX.test(value)) {
      throw new Error("Short SHA1 is not allowed");
    }
    throw new Error("Invalid commit");
  }
};

/** Prefix of the OAuth access token `argos login` stores. */
const OAUTH_ACCESS_TOKEN_PREFIX = "argos_oat_";

const mustBeArgosToken = (value: any) => {
  // An `argos login` token is that prefix plus 40 characters, so the 40-character
  // rule below would reject the one token type a human is most likely to hold.
  // Project and personal access tokens are both exactly 40.
  if (
    typeof value === "string" &&
    value.startsWith(OAUTH_ACCESS_TOKEN_PREFIX)
  ) {
    return;
  }
  if (value && value.length !== 40) {
    throw new Error("Invalid Argos repository token (must be 40 characters)");
  }
};

const minInteger = (min: number) => (value: number) => {
  if (!Number.isInteger(value)) {
    throw new Error("must be an integer");
  }
  if (value < min) {
    throw new Error(`must be at least ${min}`);
  }
};

const toInt = (value: string) => {
  if (value === "") {
    return null;
  }

  const num = Number(value);

  if (!Number.isInteger(num) || Number.isNaN(num)) {
    return num;
  }

  return num;
};

const toIntArray = (value: string | number[]) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (value === "") {
    return null;
  }

  return value.split(",").map(toInt);
};

convict.addFormat({
  name: "parallel-total",
  validate: minInteger(-1),
  coerce: toInt,
});

convict.addFormat({
  name: "parallel-index",
  validate: minInteger(1),
  coerce: toInt,
});

convict.addFormat({
  name: "diff-config",
  validate: (value) => {
    if (value === null) {
      return;
    }
    // Read again to report what is wrong, invalid JSON included.
    if (typeof value === "string") {
      parseDiff(value);
      return;
    }
    validateDiff(value);
  },
  // A preset name or custom settings as JSON, from `ARGOS_DIFF`.
  coerce: (value: string) => {
    try {
      return parseDiff(value);
    } catch {
      return value;
    }
  },
});

convict.addFormat({
  name: "int-array",
  validate: (value) => {
    if (value === null) {
      return;
    }
    if (!Array.isArray(value)) {
      throw new Error("must be an array");
    }
    for (const item of value) {
      if (!Number.isInteger(item)) {
        throw new Error("must be an array of integers");
      }
    }
  },
  coerce: toIntArray,
});

/** Argos API used unless one is named explicitly or by `ARGOS_API_BASE_URL`. */
export const DEFAULT_API_BASE_URL = "https://api.argos-ci.com/v2/";

const schema = {
  apiBaseUrl: {
    env: "ARGOS_API_BASE_URL",
    default: DEFAULT_API_BASE_URL,
    format: mustBeApiBaseUrl,
  },
  commit: {
    env: "ARGOS_COMMIT",
    default: null,
    format: mustBeCommit,
    // Null is a legitimate value for a caller that needs no git context — see
    // `requireGitContext` in `readConfig`. A non-null value is still validated.
    nullable: true,
  },
  branch: {
    env: "ARGOS_BRANCH",
    default: null,
    format: String,
    nullable: true,
  },
  token: {
    env: "ARGOS_TOKEN",
    default: null,
    format: mustBeArgosToken,
  },
  project: {
    env: "ARGOS_PROJECT",
    default: null,
    format: String,
    nullable: true,
  },
  buildName: {
    env: "ARGOS_BUILD_NAME",
    default: null,
    format: String,
    nullable: true,
  },
  mode: {
    env: "ARGOS_MODE",
    format: ["ci", "monitoring"],
    default: null,
    nullable: true,
  },
  prNumber: {
    env: "ARGOS_PR_NUMBER",
    format: Number,
    default: null,
    nullable: true,
  },
  prHeadCommit: {
    env: "ARGOS_PR_HEAD_COMMIT",
    format: String,
    default: null,
    nullable: true,
  },
  prBaseBranch: {
    env: "ARGOS_PR_BASE_BRANCH",
    format: String,
    default: null,
    nullable: true,
  },
  parallel: {
    env: "ARGOS_PARALLEL",
    default: false,
    format: Boolean,
  },
  parallelNonce: {
    env: "ARGOS_PARALLEL_NONCE",
    format: String,
    default: null,
    nullable: true,
  },
  parallelIndex: {
    env: "ARGOS_PARALLEL_INDEX",
    format: "parallel-index",
    default: null,
    nullable: true,
  },
  parallelTotal: {
    env: "ARGOS_PARALLEL_TOTAL",
    format: "parallel-total",
    default: null,
    nullable: true,
  },
  referenceBranch: {
    env: "ARGOS_REFERENCE_BRANCH",
    format: String,
    default: null,
    nullable: true,
  },
  referenceCommit: {
    env: "ARGOS_REFERENCE_COMMIT",
    format: String,
    default: null,
    nullable: true,
  },
  jobId: {
    format: String,
    default: null,
    nullable: true,
  },
  runId: {
    format: String,
    default: null,
    nullable: true,
  },
  runAttempt: {
    format: "nat",
    default: null,
    nullable: true,
  },
  repository: {
    format: String,
    default: null,
    nullable: true,
  },
  originalRepository: {
    format: String,
    default: null,
    nullable: true,
  },
  ciProvider: {
    format: String,
    default: null,
    nullable: true,
  },
  diff: {
    env: "ARGOS_DIFF",
    format: "diff-config",
    default: null,
    nullable: true,
  },
  previewBaseUrl: {
    env: "ARGOS_PREVIEW_BASE_URL",
    format: String,
    default: null,
    nullable: true,
  },
  skipped: {
    env: "ARGOS_SKIPPED",
    format: Boolean,
    default: false,
  },
  mergeQueuePrNumbers: {
    env: "ARGOS_MERGE_QUEUE_PRS",
    format: "int-array",
    default: null,
    nullable: true,
  },
  mergeQueue: {
    format: Boolean,
    default: false,
  },
  subset: {
    env: "ARGOS_SUBSET",
    format: Boolean,
    default: false,
  },
};

export interface Config {
  /**
   * Base URL of the Argos API.
   * Use this to target a self-hosted installation.
   * @default "https://api.argos-ci.com/v2/"
   */
  apiBaseUrl: string;

  /**
   * Git commit SHA.
   */
  commit: string;

  /**
   * Git branch name of the build.
   * @example "main", "develop", "release/1.0"
   */
  branch: string;

  /**
   * Argos repository access token.
   */
  token: string | null;

  /**
   * Argos project slug (`owner/project`) the build, deployment or media
   * belongs to. Required with a project token linked to several projects;
   * also disambiguates tokenless authentication when multiple Argos projects
   * are linked to the same repository.
   * @example "my-org/my-project"
   */
  project: string | null;

  /**
   * Custom build name.
   * Useful for multi-build setups on the same commit.
   */
  buildName: string | null;

  /**
   * Whether this build is split across multiple parallel jobs.
   * @default false
   */
  parallel: boolean;

  /**
   * Unique identifier shared by all parallel jobs.
   */
  parallelNonce: string | null;

  /**
   * Index of the current parallel job.
   * Must be between 1 and `parallelTotal`, or null if not set.
   */
  parallelIndex: number | null;

  /**
   * Total number of parallel jobs.
   * Use -1 if unknown, or null if not set.
   */
  parallelTotal: number | null;

  /**
   * Git branch used as the baseline for screenshot comparison.
   */
  referenceBranch: string | null;

  /**
   * Git commit SHA used as the baseline for screenshot comparison.
   */
  referenceCommit: string | null;

  /**
   * Repository slug of the source repository.
   * Example: "my-org/my-repo" or "my-user/my-repo".
   * If from a fork, this refers to the fork repository.
   */
  repository: string | null;

  /**
   * Repository slug of the original (base) repository.
   * Example: "my-org/my-repo" or "my-user/my-repo".
   * If from a fork, this refers to the base repository.
   */
  originalRepository: string | null;

  /**
   * CI job identifier (if provided by the CI environment).
   */
  jobId: string | null;

  /**
   * CI run identifier (if provided by the CI environment).
   */
  runId: string | null;

  /**
   * CI run attempt number (if provided by the CI environment).
   */
  runAttempt: number | null;

  /**
   * Pull request number associated with the build.
   */
  prNumber: number | null;

  /**
   * Pull request head commit SHA (if available).
   */
  prHeadCommit: string | null;

  /**
   * Pull request base branch (if available).
   */
  prBaseBranch: string | null;

  /**
   * Build mode to use.
   * - "ci": Review visual changes introduced by a feature branch and prevent regressions.
   * - "monitoring": Track visual changes outside the standard CI flow, either on a schedule or before a release.
   * @see https://argos-ci.com/docs/learn/platform-fundamentals/build-modes
   */
  mode: "ci" | "monitoring" | null;

  /**
   * Name of the detected CI provider (if available).
   * @example "github-actions", "gitlab-ci", "circleci"
   */
  ciProvider: string | null;

  /**
   * How screenshots are compared with their baseline, unless one sets its
   * own: a preset name or custom detectors. `null` leaves it to the project
   * settings.
   */
  diff: DiffConfig | null;

  /**
   * Base URL to use for preview links.
   * @example "https://my-preview.example.com"
   * @deprecated `ARGOS_PREVIEW_BASE_URL` is deprecated. Report the deployment
   * to Argos instead, with `argos deploy --url <url>` or `deploy({ url })`.
   * Argos links each screenshot to the same page on it.
   * @see https://argos-ci.com/docs/learn/deployments
   */
  previewBaseUrl: string | null;

  /**
   * Skip this build.
   * No screenshots are uploaded, and the commit status is marked as success.
   */
  skipped?: boolean;

  /**
   * Pull request numbers aggregated by the merge queue build.
   */
  mergeQueuePrNumbers?: number[] | null;

  /**
   * Whether this build contains only a subset of screenshots.
   * This is useful when a build is created from an incomplete test suite where some tests are skipped.
   */
  subset?: boolean;
}

function createConfig() {
  return convict<Config>(schema, { args: [], env: {} });
}

function getDefaultConfig() {
  return Object.entries(schema).reduce<Record<string, any>>(
    (cfg, [key, entry]) => {
      cfg[key] =
        "env" in entry && entry.env && process.env[entry.env]
          ? process.env[entry.env]
          : entry.default;
      return cfg;
    },
    {} as Record<string, any>,
  ) as Config;
}

/**
 * Options that change how the configuration is read, as opposed to what is in it.
 */
export type ReadConfigOptions = {
  /**
   * Require a branch and a commit, which every build-shaped command needs to
   * describe what it is reporting on.
   *
   * Set to `false` for a command that has nothing to do with a commit — uploading
   * a standalone media, say. Without it those commands cannot run outside a git
   * repository at all, and the error they fail with talks about branches.
   * @default true
   */
  requireGitContext?: boolean;
};

export async function readConfig(
  options: Partial<Config> = {},
  { requireGitContext = true }: ReadConfigOptions = {},
) {
  const config = createConfig();

  const ciEnv = await getCiEnvironment();
  const defaultConfig = getDefaultConfig();
  config.load({
    apiBaseUrl: options.apiBaseUrl || defaultConfig.apiBaseUrl,
    commit: options.commit || defaultConfig.commit || ciEnv?.commit || null,
    branch: options.branch || defaultConfig.branch || ciEnv?.branch || null,
    token: options.token || defaultConfig.token || null,
    project: options.project || defaultConfig.project || null,
    buildName: options.buildName || defaultConfig.buildName || null,
    prNumber:
      options.prNumber || defaultConfig.prNumber || ciEnv?.prNumber || null,
    prHeadCommit: defaultConfig.prHeadCommit || ciEnv?.prHeadCommit || null,
    prBaseBranch: defaultConfig.prBaseBranch || ciEnv?.prBaseBranch || null,
    referenceBranch:
      options.referenceBranch || defaultConfig.referenceBranch || null,
    referenceCommit:
      options.referenceCommit || defaultConfig.referenceCommit || null,
    diff: options.diff ?? defaultConfig.diff ?? null,
    repository: ciEnv?.repository || null,
    originalRepository: ciEnv?.originalRepository || null,
    jobId: ciEnv?.jobId || null,
    runId: ciEnv?.runId || null,
    runAttempt: ciEnv?.runAttempt || null,
    parallel: options.parallel ?? defaultConfig.parallel ?? false,
    parallelNonce:
      options.parallelNonce ||
      defaultConfig.parallelNonce ||
      ciEnv?.nonce ||
      null,
    parallelTotal: options.parallelTotal ?? defaultConfig.parallelTotal ?? null,
    parallelIndex: options.parallelIndex ?? defaultConfig.parallelIndex ?? null,
    mode: options.mode || defaultConfig.mode || null,
    ciProvider: ciEnv?.key || null,
    previewBaseUrl: defaultConfig.previewBaseUrl || null,
    skipped: options.skipped ?? defaultConfig.skipped ?? false,
    subset: options.subset ?? defaultConfig.subset ?? false,
    mergeQueuePrNumbers:
      options.mergeQueuePrNumbers ??
      defaultConfig.mergeQueuePrNumbers ??
      ciEnv?.mergeQueuePrNumbers ??
      null,
  });

  if (requireGitContext && (!config.get("branch") || !config.get("commit"))) {
    throw new Error(
      "Argos requires a branch and a commit to be set. If you are running in a non-git environment consider setting ARGOS_BRANCH and ARGOS_COMMIT environment variables.",
    );
  }

  config.validate();

  return config.get();
}

export async function getConfigFromOptions(
  {
    parallel,
    ...options
  }: Omit<Partial<Config>, "parallel"> & {
    parallel?:
      | {
          /** Unique build ID for this parallel build */
          nonce: string;
          /** The number of parallel nodes being ran */
          total: number;
          /** The index of the parallel node */
          index?: number;
        }
      | false
      | undefined;
  },
  readOptions?: ReadConfigOptions,
) {
  return readConfig(
    {
      ...options,
      parallel: parallel !== undefined ? Boolean(parallel) : undefined,
      parallelNonce: parallel ? parallel.nonce : undefined,
      parallelTotal: parallel ? parallel.total : undefined,
      parallelIndex: parallel ? parallel.index : undefined,
    },
    readOptions,
  );
}
