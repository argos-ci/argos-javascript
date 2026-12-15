import {
  getTestCaseKey,
  getTestDurations,
  getTestReportName,
  getTestReportRoot,
  planShard,
  warnNotBalanced,
  type TestRunShard,
} from "@argos-ci/core";
import type {
  TestSequencer,
  TestSequencerConstructor,
  TestSpecification,
  Vitest,
} from "vitest/node";
import type { ArgosReporterConfig } from "./options";
import { getFileIdentity } from "./test-report";

/** The first Vitest that uploads test reports, which durations come from. */
const MIN_VITEST_MAJOR = 4;

/** What durations requests send, as the test reports do. */
type BalancingOptions = Pick<
  ArgosReporterConfig,
  "testReport" | "apiBaseUrl" | "token" | "project"
>;

/** Called once the shard is planned, with whether it is balanced. */
type OnPlanned = (balanced: boolean) => void;

/**
 * A sequencer that shards by Argos file durations, around the one the config
 * sets: it sorts as that one does, and shards as it does when Argos can't
 * balance the shards.
 */
function createBalancingSequencer(
  Sequencer: TestSequencerConstructor,
  shard: TestRunShard,
  options: BalancingOptions,
  onPlanned: OnPlanned,
): TestSequencerConstructor {
  return class ArgosBalancingSequencer implements TestSequencer {
    sequencer: TestSequencer;

    constructor(ctx: Vitest) {
      this.sequencer = new Sequencer(ctx);
    }

    sort(files: TestSpecification[]) {
      return this.sequencer.sort(files);
    }

    async shard(files: TestSpecification[]) {
      const root = await getTestReportRoot();
      const kept = await planShard({
        runner: "Vitest",
        shard,
        getDurations: () =>
          getTestDurations({
            framework: "vitest",
            name: getTestReportName(options.testReport),
            shard,
            kind: "file",
            apiBaseUrl: options.apiBaseUrl,
            token: options.token,
            project: options.project,
          }),
        getUnits: () =>
          files.map((spec) => {
            const key = getTestCaseKey({
              ...getFileIdentity(spec, root),
              titlePath: [],
            });
            return { spec, id: key, keys: [key] };
          }),
      });
      onPlanned(kept !== null);
      return kept ? kept.map((unit) => unit.spec) : this.sequencer.shard(files);
    }
  };
}

/** The runs whose sequencer is set up: the plugin's hook runs per project. */
const setUp = new WeakSet<Vitest>();

/**
 * Shard a `--shard` run by how long each file takes in Argos, around the
 * sequencer the config sets. Each file, longest first, goes to the shard with
 * the least work. Requires Vitest 4 or later.
 */
export function setupBalancing(
  vitest: Vitest,
  options: BalancingOptions,
  onPlanned: OnPlanned,
) {
  const { shard, sequence } = vitest.config;
  if (!shard || shard.count <= 1 || setUp.has(vitest)) {
    return;
  }
  setUp.add(vitest);
  if (Number(vitest.version.split(".")[0]) < MIN_VITEST_MAJOR) {
    warnNotBalanced("Vitest", `it needs Vitest ${MIN_VITEST_MAJOR} or later.`);
    return;
  }
  sequence.sequencer = createBalancingSequencer(
    sequence.sequencer,
    { index: shard.index, total: shard.count },
    options,
    onPlanned,
  );
}
