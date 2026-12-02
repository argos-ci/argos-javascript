/* eslint-disable vitest/expect-expect */
import { describe, expect, it } from "vitest";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { delay, http, HttpResponse } from "msw";
import { server, setupMockServer } from "../mocks/server";
import {
  uploadFilesWithPresignedPost,
  uploadFileWithPresignedPost,
  type PresignedPostUploadInput,
} from "./s3";

setupMockServer();

const FIXTURES = join(__dirname, "../../../__fixtures__");

function createInput(key: string, fixture = "screenshots/penelope.png") {
  return {
    path: join(FIXTURES, fixture),
    url: `https://api.s3.dev/upload/${key}`,
    contentType: "image/png",
    fields: { key, "Content-Type": "image/png" },
  } satisfies PresignedPostUploadInput;
}

function createS3Error(status: number, code: string, message: string) {
  return new HttpResponse(
    `<?xml version="1.0" encoding="UTF-8"?>\n<Error><Code>${code}</Code><Message>${message}</Message></Error>`,
    { status, headers: { "Content-Type": "application/xml" } },
  );
}

/**
 * Answer the uploads to `key` with `responses`, one per attempt, then with
 * success. Returns the number of attempts that reached S3 with the file.
 */
function mockUploads(
  key: string,
  responses: (() => Response | Promise<Response>)[],
) {
  const attempts = { count: 0 };
  server.use(
    http.post(`https://api.s3.dev/upload/${key}`, async ({ request }) => {
      const formData = await request.formData();
      expect(formData.get("file")).toBeInstanceOf(File);
      const response = responses[attempts.count];
      attempts.count++;
      return response ? response() : new HttpResponse(null, { status: 204 });
    }),
  );
  return attempts;
}

describe("#uploadFileWithPresignedPost", () => {
  it.each(["screenshots/penelope.png", "png-10mb.png"])(
    "uploads %s",
    async (fixture) => {
      await uploadFileWithPresignedPost(createInput("123", fixture));
    },
  );

  it.each([
    {
      name: "a server error",
      respond: () =>
        createS3Error(503, "SlowDown", "Please reduce your request rate."),
    },
    { name: "a network error", respond: () => HttpResponse.error() },
    {
      name: "an S3 request timeout",
      respond: () =>
        createS3Error(
          400,
          "RequestTimeout",
          "Your socket connection to the server was not read from or written to within the timeout period.",
        ),
    },
  ])("retries $name", async ({ respond }) => {
    const attempts = mockUploads("a", [respond]);
    await uploadFileWithPresignedPost(createInput("a"), { minTimeout: 0 });
    expect(attempts.count).toBe(2);
  });

  it("retries an attempt that times out", async () => {
    const attempts = mockUploads("a", [
      async () => {
        await delay(1_000);
        return new HttpResponse(null, { status: 204 });
      },
    ]);
    await uploadFileWithPresignedPost(createInput("a"), {
      minTimeout: 0,
      timeout: 100,
    });
    expect(attempts.count).toBe(2);
  });

  it("does not retry a client error", async () => {
    const attempts = mockUploads("a", [
      () => createS3Error(403, "AccessDenied", "Request has expired"),
    ]);
    await expect(
      uploadFileWithPresignedPost(createInput("a"), { minTimeout: 0 }),
    ).rejects.toThrow(
      "Failed to upload file to https://api.s3.dev/upload/a: 403 Forbidden — AccessDenied: Request has expired",
    );
    expect(attempts.count).toBe(1);
  });

  it("does not retry a file it cannot read", async () => {
    const attempts = mockUploads("a", []);
    // Not the message: Node words it differently across versions
    // ("ENOENT: no such file or directory" or "Unable to open file as blob").
    await expect(
      uploadFileWithPresignedPost(createInput("a", "missing.png")),
    ).rejects.toThrow();
    expect(attempts.count).toBe(0);
  });

  it("gives up after the last retry", async () => {
    const attempts = mockUploads(
      "a",
      Array.from({ length: 10 }, () => () => HttpResponse.error()),
    );
    await expect(
      uploadFileWithPresignedPost(createInput("a"), { minTimeout: 0 }),
    ).rejects.toThrow("Failed to fetch");
    expect(attempts.count).toBe(4);
  });
});

describe("#uploadFilesWithPresignedPost", () => {
  it("uploads every file, 10 at a time", async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    const keys: string[] = [];
    server.use(
      http.post("https://api.s3.dev/upload/*", async ({ request }) => {
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        const formData = await request.formData();
        keys.push(String(formData.get("key")));
        await delay(50);
        inFlight--;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const files = Array.from({ length: 25 }, (_, index) =>
      createInput(String(index)),
    );
    await uploadFilesWithPresignedPost(files);
    expect(keys.sort()).toEqual(files.map((file) => file.fields.key).sort());
    expect(maxInFlight).toBe(10);
  });

  it("retries each file on its own", async () => {
    const a = mockUploads("a", [() => HttpResponse.error()]);
    const b = mockUploads("b", []);
    await uploadFilesWithPresignedPost([createInput("a"), createInput("b")], {
      minTimeout: 0,
    });
    expect(a.count).toBe(2);
    expect(b.count).toBe(1);
  });

  it("stops retrying the other files once one fails", async () => {
    mockUploads("a", [
      () => createS3Error(403, "AccessDenied", "Request has expired"),
    ]);
    const b = mockUploads(
      "b",
      Array.from(
        { length: 10 },
        () => () => new HttpResponse(null, { status: 500 }),
      ),
    );
    await expect(
      uploadFilesWithPresignedPost([createInput("a"), createInput("b")], {
        minTimeout: 20,
      }),
    ).rejects.toThrow("AccessDenied: Request has expired");
    // Left alone, "b" would be retried after 20-40ms, then 40-80ms.
    await sleep(200);
    expect(b.count).toBeLessThanOrEqual(1);
  });
});
