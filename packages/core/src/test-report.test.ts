import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import {
  createTestReport,
  getTestReportError,
  getTestReportFilePath,
  uploadTestReport,
} from "./test-report";
import {
  createTestReportRequests,
  finalizeTestReportRequests,
} from "../mocks/handlers/testReports";
import { server, setupMockServer } from "../mocks/server";

setupMockServer();

const report = createTestReport({
  tool: { name: "vitest", version: "5.1.2" },
  generatedBy: "@argos-ci/vitest",
  tests: [
    { name: "adds", suite: ["math"], status: "passed", duration: 12 },
    {
      name: "divides",
      suite: ["math"],
      status: "passed",
      duration: 8,
      flaky: true,
      retries: 1,
      retryAttempts: [{ attempt: 1, status: "failed", duration: 9 }],
    },
  ],
  files: [{ filePath: "src/math.test.ts", duration: 20, setupDuration: 5 }],
  start: 1_000,
  stop: 2_500,
});

const params = {
  report,
  framework: "vitest",
  apiBaseUrl: "https://api.argos-ci.dev",
  token: "92d832e0d22ab113c8979d73a87a11130eaa24a9",
};

/** Run as a Buildkite build, the simplest CI to describe with variables. */
function stubCi() {
  vi.stubEnv("GITHUB_ACTIONS", "");
  vi.stubEnv("BUILDKITE", "true");
  vi.stubEnv("BUILDKITE_COMMIT", "f16f980bd17cccfa93a1ae7766727e67950773d0");
  vi.stubEnv("BUILDKITE_BRANCH", "main");
  vi.stubEnv("BUILDKITE_BUILD_ID", "build-1");
}

describe("createTestReport", () => {
  it("counts the tests in its summary", () => {
    expect(report).toMatchObject({
      reportFormat: "CTRF",
      specVersion: "0.3.0",
      results: {
        summary: {
          tests: 2,
          passed: 2,
          failed: 0,
          flaky: 1,
          start: 1_000,
          stop: 2_500,
          duration: 1_500,
        },
        extra: { argos: { files: [{ filePath: "src/math.test.ts" }] } },
      },
    });
  });
});

describe("getTestReportFilePath", () => {
  it("makes an absolute path relative to the repository", () => {
    expect(getTestReportFilePath(__filename)).toBe(
      "packages/core/src/test-report.test.ts",
    );
  });

  it("keeps a relative path", () => {
    expect(getTestReportFilePath("e2e/login.spec.ts")).toBe(
      "e2e/login.spec.ts",
    );
  });
});

describe("getTestReportError", () => {
  it("strips terminal colors and caps the trace", () => {
    const error = getTestReportError({
      message: "\u001b[31mexpected\u001b[39m 1 to be 2",
      stack: "x".repeat(20_000),
    });
    expect(error.message).toBe("expected 1 to be 2");
    expect(error.trace).toHaveLength(16_001);
  });
});

describe("uploadTestReport", () => {
  beforeEach(() => {
    createTestReportRequests.length = 0;
    finalizeTestReportRequests.length = 0;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uploads the report of a shard from CI", async () => {
    stubCi();
    const testReport = await uploadTestReport({
      ...params,
      shard: { index: 2, total: 3 },
    });

    expect(testReport).toEqual({
      id: "7",
      testRunId: "3",
      status: "processing",
    });
    expect(createTestReportRequests).toEqual([
      expect.objectContaining({
        framework: "vitest",
        commit: "f16f980bd17cccfa93a1ae7766727e67950773d0",
        branch: "main",
        ciProvider: "buildkite",
        parallel: { nonce: "build-1", index: 2, total: 3 },
        report: {
          format: "ctrf",
          specVersion: "0.3.0",
          sha256: expect.stringMatching(/^[0-9a-f]{64}$/),
          size: expect.any(Number),
        },
      }),
    ]);
    expect(finalizeTestReportRequests).toEqual(["7"]);
  });

  it("reports a run of one shard without a nonce", async () => {
    stubCi();
    await uploadTestReport({ ...params, shard: { index: 1, total: 1 } });
    expect(createTestReportRequests[0]?.parallel).toBeNull();
  });

  it("uploads nothing outside CI", async () => {
    vi.stubEnv("GITHUB_ACTIONS", "");
    vi.stubEnv("BUILDKITE", "");
    await expect(uploadTestReport(params)).resolves.toBeNull();
    expect(createTestReportRequests).toEqual([]);
  });

  it("uploads nothing when ARGOS_TEST_REPORT is false", async () => {
    stubCi();
    vi.stubEnv("ARGOS_TEST_REPORT", "false");
    await expect(uploadTestReport(params)).resolves.toBeNull();
    expect(createTestReportRequests).toEqual([]);
  });

  it("uploads nothing when Argos does not accept reports", async () => {
    stubCi();
    server.use(
      http.post("https://api.argos-ci.dev/test-reports", () =>
        HttpResponse.json({ accepted: false }),
      ),
    );
    await expect(uploadTestReport(params)).resolves.toBeNull();
    expect(finalizeTestReportRequests).toEqual([]);
  });
});
