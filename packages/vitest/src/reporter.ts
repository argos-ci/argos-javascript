import {
  readConfig,
  upload,
  uploadTestReport,
  type UploadParameters,
} from "@argos-ci/core";
// `Reporter` also lives in `vitest/reporters`, but that entry point is gone in
// Vitest 5; `vitest/node` re-exports it in both 4 and 5.
import type { Reporter, TestModule, Vitest } from "vitest/node";
import type { ArgosReporterConfig } from "./options";
import { createVitestTestReport } from "./test-report";

export type { ArgosReporterConfig };

/**
 * Derive the Argos parallel configuration from Vitest's shard settings, matching
 * the Playwright reporter.
 *
 * Vitest's `--shard=<index>/<count>` populates `config.shard` as
 * `{ index, count }` (the `index` is 1-based, like the Argos `parallel.index`).
 * When sharding is active, Argos still needs `ARGOS_PARALLEL_NONCE` to group the
 * shards into a single build; the total and index default to the shard values
 * but can be overridden via `ARGOS_PARALLEL_TOTAL` / `ARGOS_PARALLEL_INDEX`.
 */
async function getParallelFromConfig(config: {
  shard?: { index: number; count: number } | undefined;
}): Promise<UploadParameters["parallel"] | null> {
  const { shard } = config;
  if (!shard || shard.count === 1) {
    return null;
  }
  const argosConfig = await readConfig();
  if (!argosConfig.parallelNonce) {
    throw new Error(
      "Vitest shard mode detected. Please specify the ARGOS_PARALLEL_NONCE environment variable. Read https://argos-ci.com/docs/parallel-testing",
    );
  }
  return {
    total: argosConfig.parallelTotal ?? shard.count,
    nonce: argosConfig.parallelNonce,
    index: argosConfig.parallelIndex ?? shard.index,
  };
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

  /**
   * Upload the test report of the run. It is a side channel: a failure is
   * reported, never turned into a failed run.
   */
  async uploadTestReport(modules: ReadonlyArray<TestModule>) {
    const { testReport = true } = this.config;
    if (testReport === false) {
      return;
    }
    try {
      const { shard } = this.vitest.config;
      await uploadTestReport({
        report: createVitestTestReport({
          modules,
          version: this.vitest.version,
          start: this.startTime,
          stop: Date.now(),
        }),
        framework: "vitest",
        name: typeof testReport === "object" ? testReport.name : undefined,
        shard: shard ? { index: shard.index, total: shard.count } : null,
        apiBaseUrl: this.config.apiBaseUrl,
        token: this.config.token,
        project: this.config.project,
      });
    } catch (error) {
      console.warn(
        `⚠️ Argos could not upload the test report: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  // Only on Vitest v4: v3 calls it from `onFinished`, without the modules, so
  // it uploads no test report.
  async onTestRunEnd(modules?: ReadonlyArray<TestModule>) {
    if (this.vitest.config.watch) {
      return;
    }
    const testReportUpload = modules
      ? this.uploadTestReport(modules)
      : Promise.resolve();
    try {
      await this.uploadBuild();
    } finally {
      await testReportUpload;
    }
  }

  async uploadBuild() {
    const {
      ignoreUploadFailures,
      testReport: _testReport,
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
