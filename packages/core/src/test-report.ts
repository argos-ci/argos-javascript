import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { stat, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";
import { promisify } from "node:util";
import { gzip } from "node:zlib";
import { createClient, throwAPIError } from "@argos-ci/api-client";
import type { ArgosAPISchema } from "@argos-ci/api-client";
import { createTemporaryDirectory } from "@argos-ci/util";
import { resolveArgosToken } from "./auth";
import { readConfig } from "./config";
import { debug } from "./debug";
import { hashFile } from "./hashing";
import { uploadFileWithPresignedPost } from "./s3";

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
    extra?: { argos: { files: ArgosFileTiming[] } };
  };
}

/**
 * Build a CTRF report from the tests a runner reported.
 */
export function createTestReport(input: {
  tool: { name: string; version?: string };
  generatedBy: string;
  tests: CtrfTest[];
  files: ArgosFileTiming[];
  start: number;
  stop: number;
}): CtrfReport {
  const count = (status: CtrfStatus) =>
    input.tests.filter((test) => test.status === status).length;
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
      ...(input.files.length > 0
        ? { extra: { argos: { files: input.files } } }
        : {}),
    },
  };
}

let repositoryRoot: string | undefined;

/**
 * The root of the git repository, or the working directory outside one.
 */
function getRepositoryRoot(): string {
  if (repositoryRoot === undefined) {
    try {
      repositoryRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
    } catch {
      repositoryRoot = process.cwd();
    }
  }
  return repositoryRoot;
}

/**
 * The path of a test file as Argos identifies it: relative to the repository
 * root, with `/` separators, whatever directory the runner ran from.
 */
export function getTestReportFilePath(file: string): string {
  const path = isAbsolute(file) ? relative(getRepositoryRoot(), file) : file;
  return path.split(sep).join("/");
}

// Runners color their errors for the terminal.
// eslint-disable-next-line no-control-regex
const ANSI_PATTERN = /\u001b\[[0-9;]*m/g;

function cleanText(text: string, maxLength: number): string {
  const plain = text.replace(ANSI_PATTERN, "");
  return plain.length > maxLength ? `${plain.slice(0, maxLength)}…` : plain;
}

/**
 * The message and trace of an error, without terminal colors and capped: a
 * report is uploaded from every run, and a test can fail with megabytes.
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

/**
 * Whether reporters upload test reports: on unless `ARGOS_TEST_REPORT` is
 * `false`.
 */
export function checkIsTestReportEnabled(): boolean {
  return process.env.ARGOS_TEST_REPORT !== "false";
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
   */
  shard?: { index: number; total: number } | null;

  /**
   * Base URL of the Argos API.
   * @default "https://api.argos-ci.com/v2/"
   */
  apiBaseUrl?: string;

  /**
   * Argos project token.
   */
  token?: string;

  /**
   * Argos project slug (`account/project`).
   * Required when the token is linked to several projects.
   * @default process.env.ARGOS_PROJECT
   */
  project?: string;
}

/**
 * Upload a test report to Argos, which records how long each test took and
 * whether it passed. Only from CI: a local run would skew the durations.
 * Resolves `null` when nothing was uploaded.
 */
export async function uploadTestReport(
  params: UploadTestReportParameters,
): Promise<TestReport | null> {
  if (!checkIsTestReportEnabled()) {
    debug("Test report disabled by ARGOS_TEST_REPORT");
    return null;
  }

  const config = await readConfig({
    apiBaseUrl: params.apiBaseUrl,
    token: params.token,
    project: params.project,
  });
  if (!config.ciProvider || config.ciProvider === "git") {
    debug("Not running in CI, skipping the test report");
    return null;
  }

  const authToken = await resolveArgosToken(config);
  const apiClient = createClient({ baseUrl: config.apiBaseUrl, authToken });

  const directory = await createTemporaryDirectory();
  const path = join(directory, "test-report.json.gz");
  await writeFile(path, await gzipAsync(JSON.stringify(params.report)));
  const [sha256, { size }] = await Promise.all([hashFile(path), stat(path)]);

  const parallel =
    params.shard && params.shard.total > 1 && config.parallelNonce
      ? { nonce: config.parallelNonce, ...params.shard }
      : null;

  debug("Creating test report", { size, parallel });
  const createResponse = await apiClient.POST("/test-reports", {
    body: {
      project: config.project ?? undefined,
      name: params.name ?? undefined,
      framework: params.framework,
      commit: config.commit,
      branch: config.branch,
      prNumber: config.prNumber,
      prHeadCommit: config.prHeadCommit,
      ciProvider: config.ciProvider,
      runId: config.runId,
      runAttempt: config.runAttempt,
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
