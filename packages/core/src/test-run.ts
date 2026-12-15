import type { Config } from "./config";

/**
 * A shard of a run, as the runner numbers it: `--shard=2/4` is
 * `{ index: 2, total: 4 }`.
 */
export type TestRunShard = { index: number; total: number };

/** A shard of a run its shards share in Argos. */
export type SharedParallel = { nonce: string; index: number; total: number };

/**
 * The shard in the build a sharded runner's shards upload to. They share it by
 * a parallel nonce: `ARGOS_PARALLEL_NONCE`, or the CI run's. The shard is
 * numbered as `ARGOS_PARALLEL_INDEX` and `ARGOS_PARALLEL_TOTAL` say, the
 * runner's numbers otherwise: a build can gather the shards of several suites,
 * or have a total of `-1`, known once it is finalized. `null` for a run of one
 * shard.
 *
 * Throws without a nonce: each shard would make a build of its own.
 */
export function getBuildParallel(
  config: Config,
  shard: TestRunShard | null | undefined,
  /** The test runner, as the error names it. */
  runner: string,
): SharedParallel | null {
  if (!shard || shard.total <= 1) {
    return null;
  }
  if (!config.parallelNonce) {
    throw new Error(
      `${runner} shard mode detected. Please specify the ARGOS_PARALLEL_NONCE environment variable. Read https://argos-ci.com/docs/parallel-testing`,
    );
  }
  return {
    nonce: config.parallelNonce,
    index: config.parallelIndex ?? shard.index,
    total: config.parallelTotal ?? shard.total,
  };
}

/**
 * The shard in the test run its shards share in Argos, which test reports and
 * durations requests send. Numbered as builds number it
 * ({@link getBuildParallel}), but a test run knows its total from the start:
 * for a build's total of `-1`, it counts the runner's shards. `null` for a run
 * of one shard, or shards that share no nonce.
 */
export function getSharedParallel(
  config: Config,
  shard: TestRunShard | null | undefined,
): SharedParallel | null {
  if (!shard || !config.parallelNonce) {
    return null;
  }
  const total =
    config.parallelTotal && config.parallelTotal > 0
      ? config.parallelTotal
      : shard.total;
  if (total <= 1) {
    return null;
  }
  return {
    nonce: config.parallelNonce,
    index: config.parallelIndex ?? shard.index,
    total,
  };
}

/**
 * What identifies a run in Argos, with the parallel nonce, and where it ran.
 * Test reports and durations requests send the same, so they reach the same
 * run.
 */
export function getTestRunBody(
  config: Config,
  input: { framework: string; name?: string | null },
) {
  return {
    project: config.project ?? undefined,
    name: input.name ?? undefined,
    framework: input.framework,
    commit: config.commit,
    branch: config.branch,
    prNumber: config.prNumber,
    prHeadCommit: config.prHeadCommit,
    ciProvider: config.ciProvider,
    runId: config.runId,
    runAttempt: config.runAttempt,
  };
}
