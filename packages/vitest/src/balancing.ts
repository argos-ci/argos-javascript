import {
  getTestFileKey,
  planReporterShard,
  warnNotBalanced,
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

/**
 * The runs whose sequencer is set up, as the plugin's hook runs for every
 * project, and whether their shard is balanced.
 */
const runs = new WeakMap<Vitest, { balanced: boolean }>();

/** Whether the run's shard runs the files Argos durations gave it. */
export function checkIsBalanced(vitest: Vitest): boolean {
  return runs.get(vitest)?.balanced ?? false;
}

/**
 * Keep the seed Vitest prints for a random order: it tells one from the
 * configured sequencer, `RandomSequencer`, which the wrapper hides. Asked
 * about the sequencer the config set instead.
 */
function keepSeed(vitest: Vitest, Sequencer: TestSequencerConstructor) {
  if (typeof vitest.getSeed !== "function") {
    return;
  }
  const getSeed = vitest.getSeed.bind(vitest);
  vitest.getSeed = () => {
    const { sequence } = vitest.config;
    const wrapper = sequence.sequencer;
    sequence.sequencer = Sequencer;
    try {
      return getSeed();
    } finally {
      sequence.sequencer = wrapper;
    }
  };
}

/**
 * Shard a `--shard` run by how long each file takes in Argos, around the
 * sequencer the config sets: it still sorts the files, and shards them when
 * Argos can't. Each file, longest first, goes to the shard with the least
 * work. Requires Vitest 4 or later.
 */
export function setupBalancing(
  vitest: Vitest,
  /**
   * Where the test report goes, which the durations come from: another run
   * would be created for durations asked under another name. Called once every
   * plugin has added its reporter.
   */
  getOptions: () => Pick<
    ArgosReporterConfig,
    "testReport" | "apiBaseUrl" | "token" | "project"
  >,
) {
  const { shard, sequence } = vitest.config;
  if (!shard || shard.count <= 1 || runs.has(vitest)) {
    return;
  }
  const run = { balanced: false };
  runs.set(vitest, run);
  if (Number(vitest.version.split(".")[0]) < MIN_VITEST_MAJOR) {
    warnNotBalanced("Vitest", `it needs Vitest ${MIN_VITEST_MAJOR} or later.`);
    return;
  }
  const runShard = { index: shard.index, total: shard.count };
  const Sequencer = sequence.sequencer;
  sequence.sequencer = class ArgosBalancingSequencer implements TestSequencer {
    sequencer: TestSequencer;

    constructor(ctx: Vitest) {
      this.sequencer = new Sequencer(ctx);
    }

    sort(files: TestSpecification[]) {
      return this.sequencer.sort(files);
    }

    async shard(files: TestSpecification[]) {
      // Nothing to balance, as with `passWithNoTests` and no file.
      if (files.length === 0) {
        return this.sequencer.shard(files);
      }
      const kept = await planReporterShard({
        runner: "Vitest",
        framework: "vitest",
        options: getOptions(),
        shard: runShard,
        kind: "file",
        getUnits: (root) =>
          files.map((spec) => {
            const key = getTestFileKey(getFileIdentity(spec, root));
            return { spec, id: key, keys: [key] };
          }),
      });
      run.balanced = kept !== null;
      return kept ? kept.map((unit) => unit.spec) : this.sequencer.shard(files);
    }
  };
  keepSeed(vitest, Sequencer);
}
