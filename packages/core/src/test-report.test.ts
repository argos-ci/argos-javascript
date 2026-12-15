import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import {
  createTestReport,
  getTestReportError,
  getTestReportFilePath,
  uploadReporterTestReport,
  uploadTestReport,
} from "./test-report";
import {
  createTestReportRequests,
  finalizeTestReportRequests,
} from "../mocks/handlers/testReports";
import { server, setupMockServer } from "../mocks/server";
import { stubCi } from "../mocks/ci";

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

  it("records how the shard was planned", () => {
    const planned = createTestReport({
      tool: { name: "playwright" },
      generatedBy: "@argos-ci/playwright",
      tests: [],
      files: [],
      plan: { balanced: true, plannedTests: 0 },
      start: 1_000,
      stop: 1_000,
    });
    expect(planned.results.extra).toEqual({
      argos: { balanced: true, plannedTests: 0 },
    });
  });
});

describe("getTestReportFilePath", () => {
  it("makes an absolute path relative to the root", () => {
    expect(getTestReportFilePath("/repo/e2e/login.spec.ts", "/repo")).toBe(
      "e2e/login.spec.ts",
    );
  });

  it("keeps a relative path", () => {
    expect(getTestReportFilePath("e2e/login.spec.ts", "/repo")).toBe(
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

  it("gives a run of one shard a nonce of its own", async () => {
    stubCi();
    await uploadTestReport({ ...params, shard: { index: 1, total: 1 } });
    await uploadTestReport({ ...params, shard: { index: 1, total: 1 } });
    const [first, second] = createTestReportRequests.map(
      (request) => request.parallel,
    );
    expect(first).toEqual({ nonce: expect.any(String), index: 1, total: 1 });
    expect(first?.nonce).not.toBe("build-1");
    expect(second?.nonce).not.toBe(first?.nonce);
  });

  it("numbers the shard as ARGOS_PARALLEL_INDEX and TOTAL say", async () => {
    stubCi();
    vi.stubEnv("ARGOS_PARALLEL_INDEX", "5");
    vi.stubEnv("ARGOS_PARALLEL_TOTAL", "8");
    await uploadTestReport({ ...params, shard: { index: 2, total: 3 } });
    expect(createTestReportRequests[0]?.parallel).toEqual({
      nonce: "build-1",
      index: 5,
      total: 8,
    });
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

describe("uploadReporterTestReport", () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    createTestReportRequests.length = 0;
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  function upload(option?: boolean | { name?: string }) {
    const createReport = vi.fn(() => report);
    const done = uploadReporterTestReport({
      option,
      framework: "vitest",
      shard: null,
      createReport,
      apiBaseUrl: params.apiBaseUrl,
      token: params.token,
    });
    return { done, createReport };
  }

  it("uploads from CI, named after the option", async () => {
    stubCi();
    const { done, createReport } = upload({ name: "unit" });
    await done;
    expect(createReport).toHaveBeenCalledWith(expect.any(String));
    expect(createTestReportRequests).toEqual([
      expect.objectContaining({ name: "unit", framework: "vitest" }),
    ]);
  });

  it("uploads from a CI it doesn't know that sets CI", async () => {
    vi.stubEnv("GITHUB_ACTIONS", "");
    vi.stubEnv("BUILDKITE", "");
    vi.stubEnv("CI", "true");
    // Git alone finds no branch on a detached checkout, as CI makes.
    vi.stubEnv("ARGOS_BRANCH", "main");
    vi.stubEnv("ARGOS_COMMIT", "f16f980bd17cccfa93a1ae7766727e67950773d0");
    await upload().done;
    expect(createTestReportRequests).toHaveLength(1);
  });

  it("builds and uploads nothing outside CI", async () => {
    vi.stubEnv("GITHUB_ACTIONS", "");
    vi.stubEnv("BUILDKITE", "");
    vi.stubEnv("CI", "");
    const { done, createReport } = upload();
    await done;
    expect(createReport).not.toHaveBeenCalled();
    expect(createTestReportRequests).toEqual([]);
  });

  it("builds and uploads nothing when turned off", async () => {
    stubCi();
    const byOption = upload(false);
    await byOption.done;
    vi.stubEnv("ARGOS_TEST_REPORT", "false");
    const byEnv = upload();
    await byEnv.done;
    expect(byOption.createReport).not.toHaveBeenCalled();
    expect(byEnv.createReport).not.toHaveBeenCalled();
    expect(createTestReportRequests).toEqual([]);
  });

  it("warns when the upload fails, without throwing", async () => {
    stubCi();
    server.use(
      http.post("https://api.argos-ci.dev/test-reports", () =>
        HttpResponse.json(
          { error: "Shard 1 already has a report." },
          { status: 409 },
        ),
      ),
    );
    await expect(upload().done).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("⚠️ Argos could not upload the test report:"),
    );
  });
});
