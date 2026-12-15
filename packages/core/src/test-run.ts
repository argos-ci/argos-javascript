import type { Config } from "./config";

/**
 * A shard of a run, as the runner numbers it: `--shard=2/4` is
 * `{ index: 2, total: 4 }`.
 */
export type TestRunShard = { index: number; total: number };

/**
 * The shard in the run its shards share in Argos. They share one when Argos
 * finds a parallel nonce: `ARGOS_PARALLEL_NONCE`, or the CI run.
 * `ARGOS_PARALLEL_INDEX` and `ARGOS_PARALLEL_TOTAL` override the runner's
 * numbers, as they do for builds. `null` for a run of one shard, or shards
 * that share nothing.
 */
export function getSharedParallel(
  config: Config,
  shard: TestRunShard | null | undefined,
): { nonce: string; index: number; total: number } | null {
  if (!shard || !config.parallelNonce) {
    return null;
  }
  const total = config.parallelTotal ?? shard.total;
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
