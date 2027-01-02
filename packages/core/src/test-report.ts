import { createHash, randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";
import { promisify, stripVTControlCharacters } from "node:util";
import { gzip } from "node:zlib";
import { createClient, throwAPIError } from "@argos-ci/api-client";
import type { ArgosAPISchema } from "@argos-ci/api-client";
import { createTemporaryDirectory, getGitRepositoryPath } from "@argos-ci/util";
import { resolveArgosToken } from "./auth";
import { readConfig, type Config } from "./config";
import { debug } from "./debug";
import { uploadFileWithPresignedPost } from "./s3";
import {
  getSharedParallel,
  getTestRunBody,
  type TestRunShard,
} from "./test-run";

const gzipAsync = promisify(gzip);

/**
 * The CTRF version Argos reporters write.
 * @see https://github.com/ctrf-io/ctrf
 */
const CTRF_SPEC_VERSION = "0.3.0";

/** Longest error message kept for a test, in characters. */
const MAX_MESSAGE_LENGTH = 4_000;

/** Longest stack trace kept for a test, in characters. */
const MAX_TRACE_LENGTH = 16_000;

/** Largest report Argos reads, before gzip. */
const MAX_REPORT_BYTES = 200 * 1024 * 1024;

/** Most tests a report Argos reads may list. */
const MAX_REPORT_TESTS = 100_000;

export type TestReport = ArgosAPISchema.components["schemas"]["TestReport"];

export type CtrfStatus = "passed" | "failed" | "skipped" | "pending" | "other";

export interface CtrfRetryAttempt {
  /** 1-based number of the attempt. */
  attempt: number;
  status: CtrfStatus;
  /** In milliseconds. */
  duration?: number;
  /** Epoch milliseconds. */
  start?: number;
  message?: string;
  trace?: string;
}

export interface CtrfTest {
  name: string;
  status: CtrfStatus;
  /** The final attempt, in milliseconds. */
  duration: number;
  /** Epoch milliseconds. */
  start?: number;
  stop?: number;
  /** Describe titles, outermost first. */
  suite?: string[];
  /** Relative to the repository root, with `/` separators. */
  filePath?: string;
  line?: number;
  /** The runner's own id of the test. */
  testId?: string;
  message?: string;
  trace?: string;
  tags?: string[];
  retries?: number;
  /** The attempts before the final one. */
  retryAttempts?: CtrfRetryAttempt[];
  flaky?: boolean;
  extra?: {
    argos?: {
      /** The runner's project: a Playwright project, a Vitest project. */
      variant?: string | null;
      /** Which of the repeated runs of the test this is. */
      repeatIndex?: number;
      /** `failed` for a test expected to fail. */
      expectedStatus?: "passed" | "failed" | "skipped";
      workerIndex?: number;
    };
  };
}

/** How long a file took, setup included, which runners only give per file. */
export interface ArgosFileTiming {
  filePath: string;
  variant?: string | null;
  /** The tests of the file and its hooks, in milliseconds. */
  duration: number;
  /** What runs before the tests: environment, setup files, imports. */
  setupDuration?: number;
}

/**
 * A test report in CTRF, the format Argos reads.
 * @see https://github.com/ctrf-io/ctrf
 */
export interface CtrfReport {
  reportFormat: "CTRF";
  specVersion: string;
  reportId: string;
  timestamp: string;
  generatedBy: string;
  results: {
    tool: { name: string; version?: string };
    summary: {
      tests: number;
      passed: number;
      failed: number;
      skipped: number;
      pending: number;
      other: number;
      flaky: number;
      start: number;
      stop: number;
      duration: number;
    };
    tests: CtrfTest[];
    extra?: { argos: ArgosReportExtra };
  };
}

/** What Argos reporters add to a report, under `results.extra.argos`. */
export interface ArgosReportExtra {
  files?: ArgosFileTiming[];
  /** Whether the shard ran the tests Argos durations gave it. */
  balanced?: boolean;
  /**
   * The tests the shard set out to run, which the report lists unless they
   * were stopped before running.
   */
  plannedTests?: number;
}

/**
 * Build a CTRF report from the tests a runner reported.
 */
export function createTestReport(input: {
  tool: { name: string; version?: string };
  generatedBy: string;
  tests: CtrfTest[];
  files: ArgosFileTiming[];
  /** How the shard was planned, for Argos to check that every test ran once. */
  plan?: { balanced: boolean; plannedTests: number };
  start: number;
  stop: number;
}): CtrfReport {
  const count = (status: CtrfStatus) =>
    input.tests.filter((test) => test.status === status).length;
  const extra: ArgosReportExtra = {
    ...(input.files.length > 0 ? { files: input.files } : {}),
    ...input.plan,
  };
  return {
    reportFormat: "CTRF",
    specVersion: CTRF_SPEC_VERSION,
    reportId: randomUUID(),
    timestamp: new Date().toISOString(),
    generatedBy: input.generatedBy,
    results: {
      tool: input.tool,
      summary: {
        tests: input.tests.length,
        passed: count("passed"),
        failed: count("failed"),
        skipped: count("skipped"),
        pending: count("pending"),
        other: count("other"),
        flaky: input.tests.filter((test) => test.flaky).length,
        start: input.start,
        stop: input.stop,
        duration: Math.max(0, input.stop - input.start),
      },
      tests: input.tests,
      ...(Object.keys(extra).length > 0 ? { extra: { argos: extra } } : {}),
    },
  };
}

/**
 * The path of a test file as Argos identifies it: relative to the repository
 * root, with `/` separators, whatever directory the runner ran from.
 */
export function getTestReportFilePath(file: string, root: string): string {
  const path = isAbsolute(file) ? relative(root, file) : file;
  return path.split(sep).join("/");
}

/**
 * What test file paths are relative to: the repository root, or the working
 * directory outside a repository.
 */
export async function getTestReportRoot(): Promise<string> {
  return (await getGitRepositoryPath()) ?? process.cwd();
}

/** Without terminal colors and links, and capped. */
function cleanText(text: string, maxLength: number): string {
  const plain = stripVTControlCharacters(text);
  return plain.length > maxLength ? `${plain.slice(0, maxLength)}…` : plain;
}

/**
 * The message and trace of an error, cleaned and capped: a report is uploaded
 * from every run, and a test can fail with megabytes.
 */
export function getTestReportError(
  error: { message?: string; stack?: string } | undefined,
): Pick<CtrfTest, "message" | "trace"> {
  if (!error) {
    return {};
  }
  return {
    ...(error.message
      ? { message: cleanText(error.message, MAX_MESSAGE_LENGTH) }
      : {}),
    ...(error.stack ? { trace: cleanText(error.stack, MAX_TRACE_LENGTH) } : {}),
  };
}

export interface UploadTestReportParameters {
  report: CtrfReport;

  /**
   * The test runner, such as `playwright` or `vitest`.
   */
  framework: string;

  /**
   * Names the test suite, so two suites of the same runner in one CI run make
   * two runs in Argos.
   * @default framework
   */
  name?: string | null;

  /**
   * The shard of the run this report covers, as the runner numbers it
   * (`--shard=2/4` is `{ index: 2, total: 4 }`). Shards report to one run when
   * Argos finds a parallel nonce: `ARGOS_PARALLEL_NONCE`, or the CI run.
   * `ARGOS_PARALLEL_INDEX` and `ARGOS_PARALLEL_TOTAL` override it, as they do
   * for builds.
   */
  shard?: TestRunShard | null;

  /**
   * Base URL of the Argos API.
   * @default "https://api.argos-ci.com/v2/"
   */
  apiBaseUrl?: string;

  /**
   * Argos project API key.
   */
  token?: string;

  /**
   * Argos project slug (`account/project`).
   * Required when the API key is linked to several projects.
   * @default process.env.ARGOS_PROJECT
   */
  project?: string;
}

/**
 * The run the report goes to. A run of one shard gets a nonce of its own: the
 * API client retries a request whose response it lost with the same body, and
 * Argos then hands back the run it created instead of making a second one.
 */
function getParallel(
  config: Config,
  shard: UploadTestReportParameters["shard"],
): { nonce: string; index: number; total: number } {
  return (
    getSharedParallel(config, shard) ?? {
      nonce: randomUUID(),
      index: 1,
      total: 1,
    }
  );
}

async function uploadTestReportWithConfig(
  config: Config,
  params: UploadTestReportParameters,
): Promise<TestReport | null> {
  const authToken = await resolveArgosToken(config);
  const apiClient = createClient({ baseUrl: config.apiBaseUrl, authToken });

  if (params.report.results.tests.length > MAX_REPORT_TESTS) {
    throw new Error(
      `The test report lists over ${MAX_REPORT_TESTS.toLocaleString("en-US")} tests, more than Argos reads. Split the run into shards.`,
    );
  }
  const json = JSON.stringify(params.report);
  if (Buffer.byteLength(json) > MAX_REPORT_BYTES) {
    throw new Error(
      `The test report is over ${MAX_REPORT_BYTES / 1024 / 1024} MB, more than Argos reads. Split the run into shards.`,
    );
  }
  const gzipped = await gzipAsync(json);
  const sha256 = createHash("sha256").update(gzipped).digest("hex");
  const size = gzipped.length;
  const directory = await createTemporaryDirectory();
  const path = join(directory, "test-report.json.gz");
  await writeFile(path, gzipped);

  const parallel = getParallel(config, params.shard);
  debug("Creating test report", { size, parallel });
  const createResponse = await apiClient.POST("/test-reports", {
    body: {
      ...getTestRunBody(config, params),
      parallel,
      report: {
        format: "ctrf",
        specVersion: params.report.specVersion,
        sha256,
        size,
      },
    },
  });
  if (createResponse.error) {
    throwAPIError(createResponse.error, createResponse.response);
  }
  const created = createResponse.data;
  if (!created.accepted) {
    debug("Argos does not accept test reports, skipping the upload");
    return null;
  }

  await uploadFileWithPresignedPost({
    url: created.upload.postUrl,
    fields: created.upload.fields,
    path,
    contentType: "application/gzip",
  });

  const finalizeResponse = await apiClient.POST(
    "/test-reports/{testReportId}/finalize",
    { params: { path: { testReportId: created.testReport.id } } },
  );
  if (finalizeResponse.error) {
    throwAPIError(finalizeResponse.error, finalizeResponse.response);
  }
  return finalizeResponse.data.testReport;
}

/**
 * Upload a test report to Argos, which records how long each test took and
 * whether it passed. Resolves `null` when Argos doesn't accept test reports.
 */
export async function uploadTestReport(
  params: UploadTestReportParameters,
): Promise<TestReport | null> {
  const config = await readConfig({
    apiBaseUrl: params.apiBaseUrl,
    token: params.token,
    project: params.project,
  });
  return uploadTestReportWithConfig(config, params);
}

/**
 * Whether a reporter uploads its test report: `true` by default, `false` to
 * turn it off, or the name of the suite when one CI run has several of the
 * same runner.
 */
export type TestReportOption = boolean | { name?: string };

/**
 * The name of the suite the option gives, which test reports and durations
 * requests send to reach the same run.
 */
export function getTestReportName(
  option: TestReportOption | undefined,
): string | undefined {
  return typeof option === "object" ? option.name : undefined;
}

/**
 * A CI the SDK knows, or one that says so with `CI`: an unknown CI is only
 * detected as a git checkout.
 */
function checkIsCi(config: Config): boolean {
  if (config.ciProvider && config.ciProvider !== "git") {
    return true;
  }
  const ci = process.env.CI;
  return Boolean(ci) && ci !== "false" && ci !== "0";
}

/**
 * Whether test reports are off: by the reporter's option, or by
 * `ARGOS_TEST_REPORT=false`.
 */
export function checkIsTestReportOff(
  option: TestReportOption | undefined,
): boolean {
  return option === false || process.env.ARGOS_TEST_REPORT === "false";
}

/**
 * Upload the test report of a reporter's run. Only from CI, where durations
 * are comparable, and never failing the run: a failure is a warning. Turned
 * off by the reporter's option or `ARGOS_TEST_REPORT=false`.
 */
export async function uploadReporterTestReport(input: {
  option: TestReportOption | undefined;
  framework: string;
  shard: UploadTestReportParameters["shard"];
  /**
   * Build the report, only once it is going to be uploaded. File paths are
   * made relative to `root`, the repository root.
   */
  createReport: (root: string) => CtrfReport;
  apiBaseUrl?: string;
  token?: string;
  project?: string;
}): Promise<void> {
  const { option = true } = input;
  if (checkIsTestReportOff(option)) {
    return;
  }
  try {
    const config = await readConfig({
      apiBaseUrl: input.apiBaseUrl,
      token: input.token,
      project: input.project,
    });
    if (!checkIsCi(config)) {
      debug("Not running in CI, skipping the test report");
      return;
    }
    const root = await getTestReportRoot();
    const testReport = await uploadTestReportWithConfig(config, {
      report: input.createReport(root),
      framework: input.framework,
      name: getTestReportName(option),
      shard: input.shard,
    });
    if (testReport) {
      debug(`Test report uploaded: ${testReport.id}`);
    }
  } catch (error) {
    console.warn(
      `⚠️ Argos could not upload the test report: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
