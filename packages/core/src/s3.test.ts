/* eslint-disable vitest/expect-expect */
import { describe, it } from "vitest";
import { join } from "node:path";
import { setupMockServer } from "../mocks/server";
import { uploadFileWithPresignedPost } from "./s3";

setupMockServer();

describe("#uploadFileWithPresignedPost", () => {
  it.each(["screenshots/penelope.png", "png-10mb.png"])(
    "uploads %s",
    async (fixture) => {
      await uploadFileWithPresignedPost({
        path: join(__dirname, "../../../__fixtures__", fixture),
        url: "https://api.s3.dev/upload/123",
        contentType: "image/png",
        fields: { key: "123", "Content-Type": "image/png" },
      });
    },
  );
});
