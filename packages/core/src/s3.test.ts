/* eslint-disable vitest/expect-expect */
import { describe, it } from "vitest";
import { join } from "node:path";
// import { fileURLToPath } from "node:url";
import { setupMockServer } from "../mocks/server";
import { uploadFileWithPresignedPost } from "./s3";

// const __dirname = fileURLToPath(new URL(".", import.meta.url));

setupMockServer();

describe("#upload", () => {
  it("uploads with presigned POST fields", async () => {
    await uploadFileWithPresignedPost({
      path: join(__dirname, "../../../__fixtures__/screenshots/penelope.png"),
      url: "https://api.s3.dev/upload/123",
      contentType: "image/png",
      fields: {
        key: "123",
        "Content-Type": "image/png",
      },
    });
  });

  it("uploads big images", async () => {
    await uploadFileWithPresignedPost({
      path: join(__dirname, "../../../__fixtures__/png-10mb.png"),
      url: "https://api.s3.dev/upload/123",
      contentType: "image/png",
      fields: {
        key: "123",
        "Content-Type": "image/png",
      },
    });
  });
});
