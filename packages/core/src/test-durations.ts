import { createHash } from "node:crypto";
import {
  createClient,
  formatAPIError,
  throwAPIError,
} from "@argos-ci/api-client";
import { MissingArgosTokenError, resolveArgosToken } from "./auth";
import { readConfig } from "./config";
import { debug } from "./debug";
import {
  checkIsTestReportOff,
  getTestReportName,
  getTestReportRoot,
  type TestReportOption,
  type UploadTestReportParameters,
} from "./test-report";
import {
  getSharedParallel,
  getTestRunBody,
  type TestRunShard,
} from "./test-run";

export type { TestRunShard } from "./test-run";

/**
 * How long each file or test takes, in milliseconds, keyed by
 * {@link getTestCaseKey}.
 */
export type TestDurations = Record<string, number>;

/**
 * `file` for the duration of each file, its hooks and setup included; `test`
 * for each test, when the tests of a file can go to different shards.
 */
export type TestDurationKind = "file" | "test";

/** Where a test is and what it is called, which Argos names it by. */
export interface TestCaseIdentity {
  /** The runner's project, `null` without one. */
  variant: string | null;
  /** Relative to the repository root, with `/` separators. */
  filePath: string;
  /** Describe titles, outermost first, then the test's title. Empty for a file. */
  titlePath: string[];
}

/** Where a test file is, which Argos names it by. */
export type TestFileIdentity = Omit<TestCaseIdentity, "titlePath">;

/**
 * How Argos names a test, or a file, across runs.
 */
export function getTestCaseKey(identity: TestCaseIdentity): string {
  return createHash("sha256")
    .update(
      JSON.stringify([identity.variant, identity.filePath, identity.titlePath]),
    )
    .digest("hex");
}

/**
 * How Argos names a file across runs, as the `files` timings of test reports
 * name it: a test case of no titles.
 */
export function getTestFileKey(identity: TestFileIdentity): string {
  return getTestCaseKey({ ...identity, titlePath: [] });
}

/** Sent as test reports send them, to reach the same run. */
export type GetTestDurationsParameters = Pick<
  UploadTestReportParameters,
  "framework" | "name" | "apiBaseUrl" | "token" | "project"
> & {
  /** The shard asking, as the runner numbers it. */
  shard: TestRunShard;
  kind: TestDurationKind;
};

/**
 * How long a durations request may take, retries included. Each shard waits
 * for it before running any test.
 */
const DURATIONS_TIMEOUT = 60_000;

/**
 * Argos can't send durations for a reason every shard meets alike, such as
 * the config or the response of the API to it: each shard then shards the
 * tests itself, so they still split them between them. Any other failure, a
 * network error or an error of the API, may hit some shards only.
 */
export class TestDurationsUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TestDurationsUnavailableError";
  }
}

/**
 * Whether the API turns the request down for what it is, as it would for
 * every shard: not a timeout, a rate limit, or a conflict between shards.
 */
function checkIsRequestRefused(status: number): boolean {
  return status >= 400 && status < 500 && ![408, 409, 429].includes(status);
}

/**
 * Get how long each file or test of the project takes, to split a run's shards
 * by duration. The shards ask for the run they report to, and Argos gives each
 * the same durations. Resolves `null` when Argos sends none without saying why.
 *
 * Throws a {@link TestDurationsUnavailableError} when it can't get them for a
 * reason every shard meets alike.
 */
export async function getTestDurations(
  params: GetTestDurationsParameters,
): Promise<TestDurations | null> {
  const config = await readConfig({
    apiBaseUrl: params.apiBaseUrl,
    token: params.token,
    project: params.project,
  });
  if (!config.parallelNonce) {
    throw new TestDurationsUnavailableError(
      "Missing Argos parallel nonce. Set ARGOS_PARALLEL_NONCE to a value unique to the CI run and shared by its shards.",
    );
  }
  const parallel = getSharedParallel(config, params.shard);
  if (!parallel) {
    throw new TestDurationsUnavailableError(
      `ARGOS_PARALLEL_TOTAL is ${config.parallelTotal}: Argos counts a single shard, with nothing to balance.`,
    );
  }
  let authToken: string;
  try {
    authToken = await resolveArgosToken(config);
  } catch (error) {
    if (error instanceof MissingArgosTokenError) {
      throw new TestDurationsUnavailableError(error.message);
    }
    throw error;
  }
  const apiClient = createClient({ baseUrl: config.apiBaseUrl, authToken });
  debug("Getting test durations", { kind: params.kind, parallel });
  const signal = AbortSignal.timeout(DURATIONS_TIMEOUT);
  let response;
  try {
    response = await apiClient.POST("/test-runs/durations", {
      body: {
        ...getTestRunBody(config, params),
        parallel: { nonce: parallel.nonce, total: parallel.total },
        kind: params.kind,
      },
      signal,
    });
  } catch (error) {
    if (signal.aborted) {
      throw new Error(
        `Argos did not answer within ${DURATIONS_TIMEOUT / 1000} seconds`,
        { cause: error },
      );
    }
    throw error;
  }
  if (response.error) {
    if (checkIsRequestRefused(response.response.status)) {
      throw new TestDurationsUnavailableError(
        formatAPIError(response.error, response.response),
      );
    }
    throwAPIError(response.error, response.response);
  }
  const { durations, message } = response.data;
  // Such as a limit the account reached: Argos gives every shard the same answer.
  if (!durations && message) {
    throw new TestDurationsUnavailableError(message);
  }
  return durations;
}

/** Tests that go to a shard together. */
export interface ShardUnit {
  /** Orders units that take as long: it must name the unit on every shard. */
  id: string;
  /** The durations it takes: its file's, or its tests'. */
  keys: string[];
}

function compareIds(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Split units between `total` shards by duration: each unit, longest first,
 * goes to the shard with the least work so far. A key Argos doesn't know counts
 * as the median of the ones it knows. Ties go by id, then to the first shard,
 * so every shard computes the same plan from the same units and durations.
 *
 * Returns the units of each shard, the first shard first and its longest unit
 * first, or `null` when Argos knows none of the keys.
 */
export function planShards<T extends ShardUnit>(input: {
  units: T[];
  durations: TestDurations;
  total: number;
}): T[][] | null {
  const known: number[] = [];
  const lookups = input.units.map((unit) => {
    let sum = 0;
    let unknown = 0;
    for (const key of unit.keys) {
      const duration = input.durations[key];
      // Anything but a duration counts as unknown, not as a number to add.
      if (
        typeof duration === "number" &&
        Number.isFinite(duration) &&
        duration >= 0
      ) {
        sum += duration;
        known.push(duration);
      } else {
        unknown += 1;
      }
    }
    return { unit, sum, unknown };
  });
  known.sort((a, b) => a - b);
  const median = known[Math.floor(known.length / 2)];
  if (median === undefined) {
    return null;
  }
  const costs = lookups.map(({ unit, sum, unknown }) => ({
    unit,
    // At least 1, so each of the first `total` units starts a shard.
    cost: Math.max(1, sum + unknown * median),
  }));
  costs.sort((a, b) => b.cost - a.cost || compareIds(a.unit.id, b.unit.id));

  const shards = Array.from({ length: input.total }, () => ({
    load: 0,
    units: [] as T[],
  }));
  for (const { unit, cost } of costs) {
    let lightest = shards[0]!;
    for (const shard of shards) {
      if (shard.load < lightest.load) {
        lightest = shard;
      }
    }
    lightest.load += cost;
    lightest.units.push(unit);
  }
  return shards.map((shard) => shard.units);
}

/**
 * Print why the shards aren't balanced: the runner then shards the tests
 * itself.
 */
export function warnNotBalanced(runner: string, reason: string) {
  console.warn(
    `⚠️ Argos could not balance the shards, ${runner} shards the tests itself: ${reason}`,
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * The units of this shard by Argos durations, longest first, with
 * {@link planShards}.
 *
 * Resolves `null` when the runner shards the tests itself, after one warning.
 * Only on what every shard meets alike, so that they all do: Argos sends no
 * durations, knows none of the units, or can't send durations for a
 * {@link TestDurationsUnavailableError}. A shard left without units, when
 * there are fewer than shards, resolves an empty list and warns: it runs
 * nothing, as with the runner's own sharding.
 *
 * Throws when it can't get durations for another reason, such as a network
 * error: other shards may have got them and balanced, so this one sharding
 * the tests itself would run some twice and skip others.
 */
export async function planShard<T extends ShardUnit>(input: {
  /** The test runner, as the warnings name it. */
  runner: string;
  shard: TestRunShard;
  getDurations: () => Promise<TestDurations | null>;
  /** Only called once Argos sends durations. */
  getUnits: () => T[] | Promise<T[]>;
}): Promise<T[] | null> {
  const { runner, shard } = input;
  let durations: TestDurations | null;
  try {
    durations = await input.getDurations();
  } catch (error) {
    if (error instanceof TestDurationsUnavailableError) {
      warnNotBalanced(runner, error.message);
      return null;
    }
    throw new Error(
      `Argos could not send the test durations (${getErrorMessage(error)}). Other shards may have balanced the tests, so this one can't shard them itself without running some twice and skipping others. Run the job again, or turn balancing off.`,
      { cause: error },
    );
  }
  if (!durations) {
    warnNotBalanced(
      runner,
      "Argos sent no test durations. It sends none to tokenless authentication.",
    );
    return null;
  }
  let units: T[];
  let plan: T[][] | null;
  try {
    units = await input.getUnits();
    plan = planShards({ units, durations, total: shard.total });
  } catch (error) {
    // From the same tests and durations, every shard fails alike.
    warnNotBalanced(runner, getErrorMessage(error));
    return null;
  }
  if (!plan) {
    warnNotBalanced(
      runner,
      "Argos has no durations for these tests yet. It reads the test reports uploaded from CI over the 14 days before the run.",
    );
    return null;
  }
  const kept = plan[shard.index - 1] ?? [];
  if (kept.length === 0) {
    console.warn(
      `⚠️ Argos gave shard ${shard.index}/${shard.total} no tests: there are ${units.length} groups of tests that can run apart. Use fewer shards.`,
    );
  }
  debug(
    `Balanced shard ${shard.index}/${shard.total}: ${kept.length} of ${units.length} groups`,
  );
  return kept;
}

/**
 * The units of a reporter's shard, with {@link planShard}. The durations are
 * those of the run the reporter's test reports go to, and the units are named
 * from the repository root, as the reports name them.
 */
export async function planReporterShard<T extends ShardUnit>(input: {
  /** The test runner, as the warnings name it. */
  runner: string;
  framework: string;
  /** The reporter's options, which say where its test reports go. */
  options: {
    testReport?: TestReportOption;
    apiBaseUrl?: string;
    token?: string;
    project?: string;
  };
  shard: TestRunShard;
  kind: TestDurationKind;
  /** Only called once Argos sends durations, with the repository root. */
  getUnits: (root: string) => T[];
}): Promise<T[] | null> {
  const { options, shard } = input;
  if (checkIsTestReportOff(options.testReport)) {
    warnNotBalanced(
      input.runner,
      "the durations come from test reports, which are turned off.",
    );
    return null;
  }
  // Found while Argos answers.
  const root = getTestReportRoot();
  return planShard({
    runner: input.runner,
    shard,
    getDurations: () =>
      getTestDurations({
        framework: input.framework,
        name: getTestReportName(options.testReport),
        shard,
        kind: input.kind,
        apiBaseUrl: options.apiBaseUrl,
        token: options.token,
        project: options.project,
      }),
    getUnits: async () => input.getUnits(await root),
  });
}
