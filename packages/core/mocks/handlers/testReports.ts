import { http, HttpResponse } from "msw";

type CreateTestReportRequestBody = {
  project?: string | null;
  name?: string | null;
  framework: string;
  commit: string;
  branch: string;
  parallel?: { nonce: string; index: number; total: number } | null;
  report: { format: "ctrf"; specVersion: string; sha256: string; size: number };
};

/** Records the bodies the SDK sent, so tests can assert on them. */
export const createTestReportRequests: CreateTestReportRequestBody[] = [];

/** Records the reports the SDK finalized. */
export const finalizeTestReportRequests: string[] = [];

export const createTestReport = http.post<never, CreateTestReportRequestBody>(
  "https://api.argos-ci.dev/test-reports",
  async ({ request }) => {
    createTestReportRequests.push(await request.json());
    return HttpResponse.json(
      {
        accepted: true,
        testReport: { id: "7", testRunId: "3", status: "uploading" },
        upload: {
          postUrl: "https://api.s3.dev/upload/test-report",
          fields: { key: "1/7.json.gz" },
        },
      },
      { status: 201 },
    );
  },
);

export const finalizeTestReport = http.post<{ testReportId: string }>(
  "https://api.argos-ci.dev/test-reports/:testReportId/finalize",
  ({ params }) => {
    finalizeTestReportRequests.push(params.testReportId);
    return HttpResponse.json(
      {
        testReport: {
          id: params.testReportId,
          testRunId: "3",
          status: "processing",
        },
      },
      { status: 202 },
    );
  },
);

type GetTestDurationsRequestBody = Omit<
  CreateTestReportRequestBody,
  "parallel" | "report"
> & {
  parallel: { nonce: string; total: number };
  kind?: "file" | "test";
};

/** Records the bodies of the durations requests the SDK sent. */
export const getTestDurationsRequests: GetTestDurationsRequestBody[] = [];

export const getTestDurations = http.post<never, GetTestDurationsRequestBody>(
  "https://api.argos-ci.dev/test-runs/durations",
  async ({ request }) => {
    getTestDurationsRequests.push(await request.json());
    return HttpResponse.json({ durations: { "file-key": 1200 } });
  },
);
