import {
  getBuildParallel,
  getTestReportName,
  readConfig,
  upload,
  uploadReporterTestReport,
  type UploadParameters,
} from "@argos-ci/core";
// `Reporter` also lives in `vitest/reporters`, but that entry point is gone in
// Vitest 5; `vitest/node` re-exports it in both 4 and 5.
import type {
  Reporter,
  TestModule,
  TestRunEndReason,
  Vitest,
} from "vitest/node";
import { checkIsBalanced } from "./balancing";
import type { ArgosReporterConfig } from "./options";
import { createVitestTestReport } from "./test-report";

export type { ArgosReporterConfig };

/**
 * The Argos parallel settings of `vitest --shard=<index>/<count>`, so users
 * only need `ARGOS_PARALLEL_NONCE` (see `getBuildParallel`).
 */
async function getParallelFromConfig(config: {
  shard?: { index: number; count: number } | undefined;
}): Promise<UploadParameters["parallel"] | null> {
  const { shard } = config;
  if (!shard || shard.count <= 1) {
    return null;
  }
  return getBuildParallel(
    await readConfig(),
    { index: shard.index, total: shard.count },
    "Vitest",
  );
}

/**
 * The reporter that uploads the run's test report. A run has several when its
 * plugins upload several directories, and Vitest gives each of them all the
 * tests of the run. One that names its suite goes first: under the default
 * name, the run may be mistaken for another suite of the same CI run.
 */
export function getTestReportReporter(vitest: Vitest): ArgosReporter | null {
  const reporters = vitest.config.reporters.filter(
    (reporter): reporter is ArgosReporter =>
      reporter instanceof ArgosReporter && reporter.config.testReport !== false,
  );
  return (
    reporters.find(({ config }) => getTestReportName(config.testReport)) ??
    reporters[0] ??
    null
  );
}

/**
 * Vitest reporter that uploads the screenshots captured during the run to Argos.
 */
export class ArgosReporter implements Reporter {
  vitest!: Vitest;
  config: ArgosReporterConfig;
  startTime = Date.now();

  constructor(config: ArgosReporterConfig) {
    this.config = config;
  }

  onInit(vitest: Vitest): void {
    this.vitest = vitest;
  }

  onTestRunStart(): void {
    this.startTime = Date.now();
  }

  // Compatibility for Vitest v3
  async onFinished() {
    await this.onTestRunEnd();
  }

  checkUploadsTestReport(): boolean {
    // The shards it merges have each reported their tests.
    if (this.vitest.config.mergeReports) {
      return false;
    }
    const reporter = getTestReportReporter(this.vitest);
    return !reporter || reporter === this;
  }

  uploadTestReport(modules: ReadonlyArray<TestModule>) {
    const { shard } = this.vitest.config;
    const stop = Date.now();
    return uploadReporterTestReport({
      option: this.config.testReport,
      framework: "vitest",
      shard: shard ? { index: shard.index, total: shard.count } : null,
      createReport: (root) =>
        createVitestTestReport({
          modules,
          version: this.vitest.version,
          start: this.startTime,
          stop,
          root,
          balanced: checkIsBalanced(this.vitest),
        }),
      apiBaseUrl: this.config.apiBaseUrl,
      token: this.config.token,
      project: this.config.project,
    });
  }

  /**
   * Tell Argos whether the run passed: a failed one may lack screenshots, so
   * its build can't be a baseline.
   */
  getBuildMetadata(
    unhandledErrors: ReadonlyArray<unknown>,
    reason: TestRunEndReason,
  ): UploadParameters["metadata"] {
    const { dangerouslyIgnoreUnhandledErrors, mergeReports } =
      this.vitest.config;
    // Vitest fails the run on an unhandled error, but its reason only tells
    // whether the tests passed.
    const hasFailingError =
      unhandledErrors.length > 0 && !dangerouslyIgnoreUnhandledErrors;
    return {
      testReport: {
        status: reason === "passed" && hasFailingError ? "failed" : reason,
        // When merging the reports of shards, the timing would be the merge's.
        ...(mergeReports
          ? {}
          : {
              stats: {
                startTime: new Date(this.startTime).toISOString(),
                duration: Date.now() - this.startTime,
              },
            }),
      },
    };
  }

  // Only on Vitest v4: v3 calls it from `onFinished`, without arguments, so it
  // uploads no test report and no test status.
  async onTestRunEnd(
    modules?: ReadonlyArray<TestModule>,
    unhandledErrors: ReadonlyArray<unknown> = [],
    reason?: TestRunEndReason,
  ) {
    if (this.vitest.config.watch) {
      return;
    }
    const metadata = reason && this.getBuildMetadata(unhandledErrors, reason);
    const testReportUpload =
      modules && this.checkUploadsTestReport()
        ? this.uploadTestReport(modules)
        : Promise.resolve();
    try {
      if (this.config.uploadToArgos !== false) {
        await this.uploadBuild(metadata);
      }
    } finally {
      await testReportUpload;
    }
  }

  async uploadBuild(metadata?: UploadParameters["metadata"]) {
    const {
      ignoreUploadFailures,
      testReport: _testReport,
      uploadToArgos: _uploadToArgos,
      ...uploadParameters
    } = this.config;
    try {
      // Auto-detect `vitest --shard=<index>/<count>` and map it to Argos parallel
      // options, so users only need `ARGOS_PARALLEL_NONCE`.
      const parallel = await getParallelFromConfig(this.vitest.config);
      const res = await upload({
        // Default to uploading screenshots, ARIA snapshots and `argosSnapshot`
        // files. Without this, `upload` only matches images
        // (`**/*.{png,jpg,jpeg}`), so the `.aria.yml` files produced by
        // `ariaSnapshot: true` and the `.snapshot.*` files produced by
        // `argosSnapshot` would be skipped.
        files: ["**/*.png", "**/*.aria.yml", "**/*.snapshot.*"],
        // The `.snapshot.*` glob would otherwise also match the `.argos.json`
        // metadata sidecars written next to each snapshot.
        ignore: ["**/*.argos.json"],
        // Auto-detected from the shard config; an explicit `parallel` in the
        // reporter config still wins (spread below).
        parallel: parallel ?? undefined,
        metadata,
        ...uploadParameters,
      });
      console.log(`✅ Argos build created: ${res.build.url}`);
    } catch (error) {
      // Vitest decides the exit code before reporters run `onTestRunEnd`, so
      // an error thrown here would surface as an "Unhandled Error" without
      // failing the run (exit code 0). Report it and fail the run explicitly.
      console.error(`❌ Error while creating the Argos build`);
      console.error(error);
      if (ignoreUploadFailures) {
        console.warn(
          "⚠️ Upload failure ignored due to the `ignoreUploadFailures` option",
        );
      } else {
        process.exitCode = 1;
      }
    }
  }
}
