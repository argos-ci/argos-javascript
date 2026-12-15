import { createHash } from "node:crypto";
import { createClient, throwAPIError } from "@argos-ci/api-client";
import { resolveArgosToken } from "./auth";
import { readConfig } from "./config";
import { debug } from "./debug";
import type { UploadTestReportParameters } from "./test-report";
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
 * Get how long each file or test of the project takes, to split a run's shards
 * by duration. The shards ask for the run they report to, and Argos gives each
 * the same durations. Resolves `null` when Argos doesn't serve durations.
 */
export async function getTestDurations(
  params: GetTestDurationsParameters,
): Promise<TestDurations | null> {
  const config = await readConfig({
    apiBaseUrl: params.apiBaseUrl,
    token: params.token,
    project: params.project,
  });
  const parallel = getSharedParallel(config, params.shard);
  if (!parallel) {
    throw new Error(
      "Missing Argos parallel nonce. Set ARGOS_PARALLEL_NONCE to a value unique to the CI run and shared by its shards.",
    );
  }
  const authToken = await resolveArgosToken(config);
  const apiClient = createClient({ baseUrl: config.apiBaseUrl, authToken });
  debug("Getting test durations", { kind: params.kind, parallel });
  const response = await apiClient.POST("/test-runs/durations", {
    body: {
      ...getTestRunBody(config, params),
      parallel: { nonce: parallel.nonce, total: parallel.total },
      kind: params.kind,
    },
  });
  if (response.error) {
    throwAPIError(response.error, response.response);
  }
  return response.data.durations;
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
 * Returns the units of each shard, the first shard first, or `null` when Argos
 * knows none of the keys.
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
      if (duration === undefined) {
        unknown += 1;
      } else {
        sum += duration;
        known.push(duration);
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

/**
 * The units of this shard by Argos durations, with {@link planShards}.
 *
 * Resolves `null` when the runner shards the tests itself: Argos can't be
 * reached, sends no durations, or knows none of the units. It then warns once.
 * A shard left without units, when there are fewer than shards, resolves an
 * empty list and warns: it runs nothing, as with the runner's own sharding.
 */
export async function planShard<T extends ShardUnit>(input: {
  /** The test runner, as the warnings name it. */
  runner: string;
  shard: TestRunShard;
  getDurations: () => Promise<TestDurations | null>;
  /** Only called once Argos sends durations. */
  getUnits: () => T[];
}): Promise<T[] | null> {
  const { runner, shard } = input;
  let durations: TestDurations | null;
  try {
    durations = await input.getDurations();
  } catch (error) {
    warnNotBalanced(
      runner,
      error instanceof Error ? error.message : String(error),
    );
    return null;
  }
  if (!durations) {
    warnNotBalanced(
      runner,
      "Argos sent no test durations. It sends none to tokenless authentication.",
    );
    return null;
  }
  const units = input.getUnits();
  const plan = planShards({ units, durations, total: shard.total });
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
