import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";
import chalk from "chalk";
import { readConfig, upload, uploadTestReport } from "@argos-ci/core";
import type { UploadParameters } from "@argos-ci/core";
import { copyFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  checkIsArgosMetadata,
  checkIsArgosSnapshot,
  checkIsAutomaticScreenshot,
  checkIsTrace,
  getAttachmentFilename,
} from "./attachment";
import { getMetadataFromTestCase } from "./metadata";
import { createPlaywrightTestReport } from "./test-report";
import { debug } from "./debug";
import { createDirectory, createTemporaryDirectory } from "@argos-ci/util";
import {
  getAutomaticScreenshotName,
  METADATA_EXTENSION,
  PNG_EXTENSION,
} from "./util";

/**
 * Dynamic build name.
 * We require all values in order to ensure it works correctly in parallel mode.
 */
type DynamicBuildName<T extends readonly string[]> = {
  /**
   * The values that the build name can take.
   * It is required to ensure Argos will always upload
   * for each build name in order to work in sharding mode.
   */
  values: readonly [...T];
  /**
   * Get the build name for a test case.
   * Returns any of the values in `values`.
   */
  get: (test: TestCase) => T[number];
};

export type ArgosReporterOptions<T extends string[] = string[]> = Omit<
  UploadParameters,
  "files" | "root" | "buildName" | "metadata"
> & {
  /**
   * Upload the report to Argos.
   * @default true
   */
  uploadToArgos?: boolean;

  /**
   * If true, the reporter will not fail the test suite when the upload fails.
   * @default false
   */
  ignoreUploadFailures?: boolean;

  /**
   * The name of the build in Argos.
   * Can be a string or a function that receives the test case and returns the build name.
   */
  buildName?: string | DynamicBuildName<T> | null;

  /**
   * Upload a test report from CI: how long each test took and whether it
   * passed. Set `false` to turn it off, or name the suite when one CI run has
   * several Playwright suites. A failed upload never fails the run.
   * Can also be turned off with `ARGOS_TEST_REPORT=false`.
   * @default true
   */
  testReport?: boolean | { name?: string };
};

/**
 * Check if the build name is dynamic.
 */
function checkIsDynamicBuildName(
  buildName: ArgosReporterOptions["buildName"],
): buildName is DynamicBuildName<string[]> {
  return Boolean(typeof buildName === "object" && buildName);
}

/**
 * Chromium launch arguments recommended to stabilize font rendering
 * and get consistent Argos screenshots.
 */
const RECOMMENDED_CHROMIUM_ARGS = [
  "--disable-lcd-text",
  "--font-render-hinting=none",
];

/**
 * Warn if the Playwright config is missing the recommended Chromium launch
 * options used to stabilize screenshots.
 */
function checkLaunchOptions(config: FullConfig) {
  for (const project of config.projects) {
    // These flags only apply to Chromium. Resolve the browser like Playwright
    // does: `browserName`, then `defaultBrowserType` (set by device presets
    // such as `devices["Desktop Firefox"]`), then Chromium.
    const browserName =
      project.use.browserName ?? project.use.defaultBrowserType ?? "chromium";
    if (browserName !== "chromium") {
      continue;
    }

    const args = project.use.launchOptions?.args ?? [];
    const missing = RECOMMENDED_CHROMIUM_ARGS.filter(
      (arg) => !args.includes(arg),
    );

    if (missing.length > 0) {
      const projectLabel = project.name || "default";
      console.warn(
        chalk.yellow(
          `⚠️  Argos: Playwright project "${projectLabel}" is missing recommended launchOptions args: ${missing.join(
            ", ",
          )}.\n` +
            `   Add them to stabilize font rendering and get consistent screenshots. See https://argos-ci.com/docs/reference/playwright`,
        ),
      );
    }
  }
}

export function createArgosReporterOptions<T extends string[]>(
  options: ArgosReporterOptions<T>,
): ArgosReporterOptions<T> {
  return options;
}

async function getParallelFromConfig(
  config: FullConfig,
): Promise<null | UploadParameters["parallel"]> {
  if (!config.shard) {
    return null;
  }
  if (config.shard.total === 1) {
    return null;
  }
  const argosConfig = await readConfig();
  if (!argosConfig.parallelNonce) {
    throw new Error(
      "Playwright shard mode detected. Please specify ARGOS_PARALLEL_NONCE env variable. Read /parallel-testing",
    );
  }
  return {
    total: argosConfig.parallelTotal ?? config.shard.total,
    nonce: argosConfig.parallelNonce,
    index: argosConfig.parallelIndex ?? config.shard.current,
  };
}

class ArgosReporter implements Reporter {
  rootUploadDirectoryPromise: null | Promise<string>;
  uploadDirectoryPromises: Map<string, Promise<string>>;
  config: ArgosReporterOptions;
  playwrightConfig!: FullConfig;
  rootSuite!: Suite;
  uploadToArgos: boolean;

  constructor(config: ArgosReporterOptions) {
    this.config = config;
    this.uploadToArgos = config.uploadToArgos ?? true;
    this.rootUploadDirectoryPromise = null;
    this.uploadDirectoryPromises = new Map();
  }

  /**
   * Write a file to the temporary directory.
   */
  async writeFile(path: string, body: Buffer | string) {
    await createDirectory(dirname(path));
    debug(`Writing file to ${path}`);
    await writeFile(path, body);
    debug(`File written to ${path}`);
  }

  /**
   * Copy a file to the temporary directory.
   */
  async copyFile(from: string, to: string) {
    await createDirectory(dirname(to));
    debug(`Copying file from ${from} to ${to}`);
    await copyFile(from, to);
    debug(`File copied from ${from} to ${to}`);
  }

  /**
   * Copy the trace file if found in the result.
   */
  async copyTraceIfFound(result: TestResult, path: string) {
    const trace = result.attachments.find(checkIsTrace) ?? null;
    if (trace) {
      await this.copyFile(trace.path, path + ".pw-trace.zip");
    }
  }

  /**
   * Get the root upload directory (cached).
   */
  getRootUploadDirectory() {
    if (!this.rootUploadDirectoryPromise) {
      this.rootUploadDirectoryPromise = createTemporaryDirectory();
    }
    return this.rootUploadDirectoryPromise;
  }

  onBegin(config: FullConfig, suite: Suite) {
    debug("ArgosReporter:onBegin");
    this.playwrightConfig = config;
    this.rootSuite = suite;
    checkLaunchOptions(config);
  }

  async onTestEnd(test: TestCase, result: TestResult) {
    const buildName = checkIsDynamicBuildName(this.config.buildName)
      ? this.config.buildName.get(test)
      : this.config.buildName;

    if (buildName === "") {
      throw new Error('Argos "buildName" cannot be an empty string.');
    }

    const rootUploadDir = await this.getRootUploadDirectory();
    const uploadDir = buildName
      ? join(rootUploadDir, buildName)
      : rootUploadDir;
    debug("ArgosReporter:onTestEnd");
    await Promise.all(
      result.attachments.map(async (attachment) => {
        if (
          checkIsArgosSnapshot(attachment) ||
          checkIsArgosMetadata(attachment)
        ) {
          const path = join(uploadDir, getAttachmentFilename(attachment));
          await Promise.all([
            this.copyFile(attachment.path, path),
            this.copyTraceIfFound(result, path),
          ]);
          return;
        }

        // Error screenshots are sent to Argos
        if (checkIsAutomaticScreenshot(attachment)) {
          const metadata = await getMetadataFromTestCase(test, result);
          const name = getAutomaticScreenshotName(test, result);
          const path = join(uploadDir, `${name}${PNG_EXTENSION}`);
          await Promise.all([
            this.writeFile(path + METADATA_EXTENSION, JSON.stringify(metadata)),
            this.copyFile(attachment.path, path),
            this.copyTraceIfFound(result, path),
          ]);
          return;
        }
      }),
    );
  }

  /**
   * Upload the test report of the run. It is a side channel: a failure is
   * reported, never turned into a failed run.
   */
  async uploadTestReport(result: FullResult) {
    const { testReport = true } = this.config;
    if (testReport === false) {
      return;
    }
    try {
      const { shard } = this.playwrightConfig;
      const uploaded = await uploadTestReport({
        report: createPlaywrightTestReport({
          config: this.playwrightConfig,
          suite: this.rootSuite,
          result,
        }),
        framework: "playwright",
        name: typeof testReport === "object" ? testReport.name : undefined,
        shard: shard ? { index: shard.current, total: shard.total } : null,
        apiBaseUrl: this.config.apiBaseUrl,
        token: this.config.token,
        project: this.config.project,
      });
      if (uploaded) {
        debug(`Test report uploaded: ${uploaded.id}`);
      }
    } catch (error) {
      console.warn(
        chalk.yellow(
          `⚠️  Argos could not upload the test report: ${error instanceof Error ? error.message : String(error)}`,
        ),
      );
    }
  }

  async onEnd(result: FullResult) {
    debug("ArgosReporter:onEnd");
    const rootUploadDir = await this.getRootUploadDirectory();
    if (!this.uploadToArgos) {
      debug("Not uploading to Argos because uploadToArgos is false.");
      debug(`Upload directory: ${rootUploadDir}`);
      return;
    }

    const testReportUpload = this.uploadTestReport(result);
    try {
      return await this.uploadBuild(result, rootUploadDir);
    } finally {
      await testReportUpload;
    }
  }

  async uploadBuild(result: FullResult, rootUploadDir: string) {
    debug("Getting parallel from config");
    const parallel = await getParallelFromConfig(this.playwrightConfig);
    if (parallel) {
      debug(
        `Using parallel config — total: ${parallel.total}, nonce: "${parallel.nonce}"`,
      );
    } else {
      debug("Non-parallel mode");
    }

    const buildNameConfig = this.config.buildName;
    const uploadOptions = {
      files: ["**/*.png", "**/*.aria.yml"],
      parallel: parallel ?? undefined,
      ...this.config,
      buildName: undefined, // We will set it later
      metadata: {
        testReport: {
          status: result.status,
          stats: {
            startTime: result.startTime.toISOString(),
            duration: result.duration,
          },
        },
      },
    } satisfies Partial<UploadParameters>;
    try {
      if (checkIsDynamicBuildName(buildNameConfig)) {
        debug(
          `Dynamic build names, uploading to Argos for each build name: ${buildNameConfig.values.join()}`,
        );
        const directories = await readdir(rootUploadDir);
        // Check if the buildName.values are consistent with the directories created
        if (directories.some((dir) => !buildNameConfig.values.includes(dir))) {
          throw new Error(
            `The \`buildName.values\` (${buildNameConfig.values.join(", ")}) are inconsistent with the \`buildName.get\` returns values (${directories.join(", ")}). Please fix the configuration.`,
          );
        }
        // In non-parallel mode, we iterate over the directories to avoid creating useless builds
        const iteratesOnBuildNames = parallel
          ? buildNameConfig.values
          : directories;
        // Iterate over each build name and upload the snapshots
        for (const buildName of iteratesOnBuildNames) {
          const uploadDir = join(rootUploadDir, buildName);
          await createDirectory(uploadDir);
          debug(`Uploading to Argos for build: ${buildName}`);
          const res = await upload({
            ...uploadOptions,
            root: uploadDir,
            buildName,
          });
          console.log(
            chalk.green(
              `✅ Argos "${buildName}" build created: ${res.build.url}`,
            ),
          );
        }
      } else {
        debug("Uploading to Argos");
        const uploadDir = buildNameConfig
          ? join(rootUploadDir, buildNameConfig)
          : rootUploadDir;
        const res = await upload({
          ...uploadOptions,
          root: uploadDir,
          buildName: buildNameConfig ?? undefined,
        });
        console.log(chalk.green(`✅ Argos build created: ${res.build.url}`));
      }
    } catch (error) {
      console.error(chalk.red(`❌ Error while creating the Argos build`));
      console.error(error);
      if (!this.config.ignoreUploadFailures) {
        return { status: "failed" as const };
      } else {
        console.warn(
          chalk.yellow(
            "⚠️  Upload failure ignored due to ignoreUploadFailures option",
          ),
        );
      }
    }
    return;
  }

  printsToStdio() {
    return false;
  }
}

export default ArgosReporter;
