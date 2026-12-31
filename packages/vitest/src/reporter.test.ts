import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Vitest } from "vitest/node";
import type * as ArgosCore from "@argos-ci/core";

const { upload, readConfig, uploadReporterTestReport } = vi.hoisted(() => ({
  upload: vi.fn(),
  readConfig: vi.fn(),
  uploadReporterTestReport: vi.fn(),
}));
// The report itself is built with the real helpers.
vi.mock("@argos-ci/core", async (importOriginal) => ({
  ...(await importOriginal<typeof ArgosCore>()),
  upload,
  readConfig,
  uploadReporterTestReport,
}));

import { ArgosReporter } from "./reporter";

function createVitest(config: {
  watch?: boolean;
  shard?: { index: number; count: number };
  mergeReports?: string;
  dangerouslyIgnoreUnhandledErrors?: boolean;
  reporters?: ArgosReporter[];
}): Vitest {
  return {
    config: { watch: false, reporters: [], ...config },
  } as unknown as Vitest;
}

/** Default Argos config with no parallel env variables set. */
function argosConfig(
  overrides: Partial<{
    parallelNonce: string | null;
    parallelTotal: number | null;
    parallelIndex: number | null;
  }> = {},
) {
  return {
    parallelNonce: null,
    parallelTotal: null,
    parallelIndex: null,
    ...overrides,
  };
}

describe("ArgosReporter", () => {
  let log: ReturnType<typeof vi.spyOn>;
  let error: ReturnType<typeof vi.spyOn>;
  let warn: ReturnType<typeof vi.spyOn>;
  let savedExitCode: typeof process.exitCode;

  beforeEach(() => {
    upload.mockReset();
    upload.mockResolvedValue({
      build: { url: "https://argos-ci.com/build/1" },
    });
    uploadReporterTestReport.mockReset();
    uploadReporterTestReport.mockResolvedValue(undefined);
    readConfig.mockReset();
    readConfig.mockResolvedValue(argosConfig());
    log = vi.spyOn(console, "log").mockImplementation(() => {});
    error = vi.spyOn(console, "error").mockImplementation(() => {});
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    savedExitCode = process.exitCode;
    process.exitCode = undefined;
  });

  afterEach(() => {
    process.exitCode = savedExitCode;
    vi.restoreAllMocks();
  });

  it("uploads screenshots, ARIA and value snapshots at the end of a non-watch run and logs the build URL", async () => {
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({}));
    await reporter.onTestRunEnd();
    expect(upload).toHaveBeenCalledTimes(1);
    expect(upload).toHaveBeenCalledWith({
      files: ["**/*.png", "**/*.aria.yml", "**/*.snapshot.*"],
      ignore: ["**/*.argos.json"],
      buildName: "test",
    });
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining("https://argos-ci.com/build/1"),
    );
  });

  it("lets the config override the default files glob", async () => {
    const reporter = new ArgosReporter({
      buildName: "test",
      files: ["custom/**/*.png"],
    });
    reporter.onInit(createVitest({}));
    await reporter.onTestRunEnd();
    expect(upload).toHaveBeenCalledWith({
      files: ["custom/**/*.png"],
      ignore: ["**/*.argos.json"],
      buildName: "test",
    });
  });

  it("reports upload failures and fails the run without throwing", async () => {
    // A rejection from the reporter hook would surface in Vitest as an
    // "Unhandled Error" without failing the run: the reporter must catch it
    // and fail the run through the process exit code instead.
    upload.mockRejectedValue(new Error("upload failed"));
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({}));
    await expect(reporter.onTestRunEnd()).resolves.toBeUndefined();
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("Error while creating the Argos build"),
    );
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ message: "upload failed" }),
    );
    expect(process.exitCode).toBe(1);
  });

  it("does not fail the run on upload failure with `ignoreUploadFailures`", async () => {
    upload.mockRejectedValue(new Error("upload failed"));
    const reporter = new ArgosReporter({
      buildName: "test",
      ignoreUploadFailures: true,
    });
    reporter.onInit(createVitest({}));
    await expect(reporter.onTestRunEnd()).resolves.toBeUndefined();
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("Error while creating the Argos build"),
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("ignoreUploadFailures"),
    );
    expect(process.exitCode).toBe(undefined);
  });

  it("does not pass `ignoreUploadFailures` to upload", async () => {
    const reporter = new ArgosReporter({
      buildName: "test",
      ignoreUploadFailures: true,
    });
    reporter.onInit(createVitest({}));
    await reporter.onTestRunEnd();
    expect(upload).toHaveBeenCalledWith({
      files: ["**/*.png", "**/*.aria.yml", "**/*.snapshot.*"],
      ignore: ["**/*.argos.json"],
      buildName: "test",
    });
  });

  it("does not upload in watch mode", async () => {
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({ watch: true }));
    await reporter.onTestRunEnd();
    expect(upload).not.toHaveBeenCalled();
  });

  it("onFinished delegates to onTestRunEnd for Vitest v3 compatibility", async () => {
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({}));
    await reporter.onFinished();
    expect(upload).toHaveBeenCalledTimes(1);
  });

  it("does not set parallel when not sharding", async () => {
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({}));
    await reporter.onTestRunEnd();
    // Without a shard config we never read the Argos config.
    expect(readConfig).not.toHaveBeenCalled();
    expect(upload).toHaveBeenCalledWith(
      expect.objectContaining({ parallel: undefined }),
    );
  });

  it("derives parallel options from `vitest --shard=2/4`", async () => {
    readConfig.mockResolvedValue(argosConfig({ parallelNonce: "nonce-1" }));
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({ shard: { index: 2, count: 4 } }));
    await reporter.onTestRunEnd();
    expect(upload).toHaveBeenCalledWith(
      expect.objectContaining({
        parallel: { total: 4, nonce: "nonce-1", index: 2 },
      }),
    );
  });

  it("fails the run when sharding without ARGOS_PARALLEL_NONCE", async () => {
    readConfig.mockResolvedValue(argosConfig({ parallelNonce: null }));
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({ shard: { index: 1, count: 4 } }));
    await expect(reporter.onTestRunEnd()).resolves.toBeUndefined();
    expect(upload).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining("ARGOS_PARALLEL_NONCE"),
      }),
    );
    expect(process.exitCode).toBe(1);
  });

  it("lets ARGOS_PARALLEL_TOTAL/INDEX override the shard values", async () => {
    readConfig.mockResolvedValue(
      argosConfig({
        parallelNonce: "nonce-1",
        parallelTotal: 8,
        parallelIndex: 5,
      }),
    );
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({ shard: { index: 2, count: 4 } }));
    await reporter.onTestRunEnd();
    expect(upload).toHaveBeenCalledWith(
      expect.objectContaining({
        parallel: { total: 8, nonce: "nonce-1", index: 5 },
      }),
    );
  });

  it("ignores a single shard (count 1)", async () => {
    const reporter = new ArgosReporter({ buildName: "test" });
    reporter.onInit(createVitest({ shard: { index: 1, count: 1 } }));
    await reporter.onTestRunEnd();
    expect(readConfig).not.toHaveBeenCalled();
    expect(upload).toHaveBeenCalledWith(
      expect.objectContaining({ parallel: undefined }),
    );
  });

  it("lets an explicit reporter `parallel` config win over shard detection", async () => {
    readConfig.mockResolvedValue(argosConfig({ parallelNonce: "nonce-1" }));
    const reporter = new ArgosReporter({
      buildName: "test",
      parallel: { total: 2, nonce: "explicit", index: 1 },
    });
    reporter.onInit(createVitest({ shard: { index: 2, count: 4 } }));
    await reporter.onTestRunEnd();
    expect(upload).toHaveBeenCalledWith(
      expect.objectContaining({
        parallel: { total: 2, nonce: "explicit", index: 1 },
      }),
    );
  });

  describe("test status", () => {
    it.each(["passed", "failed", "interrupted"] as const)(
      "sends the status of a %s run with the build",
      async (reason) => {
        const reporter = new ArgosReporter({});
        reporter.onInit(createVitest({}));
        reporter.onTestRunStart();
        await reporter.onTestRunEnd([], [], reason);
        expect(upload).toHaveBeenCalledWith(
          expect.objectContaining({
            metadata: {
              testReport: {
                status: reason,
                stats: {
                  startTime: new Date(reporter.startTime).toISOString(),
                  duration: expect.any(Number),
                },
              },
            },
          }),
        );
      },
    );

    // Vitest exits with code 1, but still gives "passed" as the reason.
    it.each([
      { ignored: false, status: "failed" },
      { ignored: true, status: "passed" },
    ])(
      "sends $status on an unhandled error with `dangerouslyIgnoreUnhandledErrors: $ignored`",
      async ({ ignored, status }) => {
        const reporter = new ArgosReporter({});
        reporter.onInit(
          createVitest({ dangerouslyIgnoreUnhandledErrors: ignored }),
        );
        await reporter.onTestRunEnd([], [new Error("unhandled")], "passed");
        expect(upload).toHaveBeenCalledWith(
          expect.objectContaining({
            metadata: { testReport: expect.objectContaining({ status }) },
          }),
        );
      },
    );

    it("sends the status without the timing when merging the reports of shards", async () => {
      const reporter = new ArgosReporter({});
      reporter.onInit(createVitest({ mergeReports: ".vitest-reports" }));
      await reporter.onTestRunEnd([], [], "failed");
      expect(upload).toHaveBeenCalledWith(
        expect.objectContaining({
          metadata: { testReport: { status: "failed" } },
        }),
      );
    });

    it("lets an explicit reporter `metadata` config win", async () => {
      const metadata = { testReport: { status: "passed" as const } };
      const reporter = new ArgosReporter({ metadata });
      reporter.onInit(createVitest({}));
      await reporter.onTestRunEnd([], [], "failed");
      expect(upload).toHaveBeenCalledWith(
        expect.objectContaining({ metadata }),
      );
    });
  });

  describe("test report", () => {
    it("uploads the report of the modules Vitest passes, with its shard", async () => {
      readConfig.mockResolvedValue(argosConfig({ parallelNonce: "nonce-1" }));
      const reporter = new ArgosReporter({
        buildName: "test",
        testReport: { name: "unit" },
      });
      reporter.onInit(createVitest({ shard: { index: 2, count: 3 } }));
      await reporter.onTestRunEnd([]);
      expect(uploadReporterTestReport).toHaveBeenCalledWith(
        expect.objectContaining({
          option: { name: "unit" },
          framework: "vitest",
          shard: { index: 2, total: 3 },
        }),
      );
      const [{ createReport }] = uploadReporterTestReport.mock.calls[0] ?? [];
      expect(createReport("/repo")).toMatchObject({ reportFormat: "CTRF" });
    });

    it("uploads only the report with `uploadToArgos: false`", async () => {
      const reporter = new ArgosReporter({ uploadToArgos: false });
      reporter.onInit(createVitest({}));
      await reporter.onTestRunEnd([]);
      expect(uploadReporterTestReport).toHaveBeenCalledTimes(1);
      expect(upload).not.toHaveBeenCalled();
    });

    it("uploads one for the run, from the reporter that names its suite", async () => {
      const reporters = [
        new ArgosReporter({ root: "/a", testReport: false }),
        new ArgosReporter({ root: "/b" }),
        new ArgosReporter({ root: "/c", testReport: { name: "stories" } }),
      ];
      const vitest = createVitest({ reporters });
      for (const reporter of reporters) {
        reporter.onInit(vitest);
        await reporter.onTestRunEnd([]);
      }
      expect(uploadReporterTestReport).toHaveBeenCalledTimes(1);
      expect(uploadReporterTestReport).toHaveBeenCalledWith(
        expect.objectContaining({ option: { name: "stories" } }),
      );
      expect(upload).toHaveBeenCalledTimes(3);
    });

    it("uploads none when merging the reports of shards, which sent theirs", async () => {
      const reporter = new ArgosReporter({});
      reporter.onInit(createVitest({ mergeReports: ".vitest-reports" }));
      await reporter.onTestRunEnd([]);
      expect(uploadReporterTestReport).not.toHaveBeenCalled();
      expect(upload).toHaveBeenCalledTimes(1);
    });

    it("uploads none on Vitest 3, which passes no modules", async () => {
      const reporter = new ArgosReporter({});
      reporter.onInit(createVitest({}));
      await reporter.onFinished();
      expect(uploadReporterTestReport).not.toHaveBeenCalled();
    });
  });
});
