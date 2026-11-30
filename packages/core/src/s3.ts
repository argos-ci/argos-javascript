import { openAsBlob } from "node:fs";
import { basename } from "node:path";
import { debug, debugTime, debugTimeEnd } from "./debug";
import { chunk } from "./util/chunk";

/** Files uploaded to S3 at once. */
const UPLOAD_CHUNK_SIZE = 10;

export interface PresignedPostUploadInput {
  url: string;
  fields: Record<string, string>;
  path: string;
  contentType: string;
}

/**
 * On failure, S3 responds with an XML body describing the error, e.g.:
 *
 *   <?xml version="1.0" encoding="UTF-8"?>
 *   <Error>
 *     <Code>AccessDenied</Code>
 *     <Message>Request has expired</Message>
 *     ...
 *   </Error>
 *
 * Extract the `Code` and `Message` so the user gets the actual reason for the
 * failure instead of a generic HTTP status. Returns `null` when the body
 * cannot be read or does not look like an S3 error document.
 */
async function readS3ErrorMessage(response: Response): Promise<string | null> {
  try {
    const body = await response.text();
    // Trim captures: pretty-printed XML can leave whitespace/newlines around
    // the inner text. `[\s\S]` matches across lines in case the value wraps.
    const code = body.match(/<Code>([\s\S]*?)<\/Code>/)?.[1]?.trim();
    const message = body.match(/<Message>([\s\S]*?)<\/Message>/)?.[1]?.trim();
    if (code && message) {
      return `${code}: ${message}`;
    }
    return message || code || null;
  } catch {
    return null;
  }
}

/**
 * Build an error for a failed upload, including the S3 error details when
 * available so the user can understand why the upload was rejected.
 */
async function createUploadError(
  url: string,
  response: Response,
): Promise<Error> {
  const detail = await readS3ErrorMessage(response);
  // `statusText` is often empty in Node (e.g. HTTP/2), so only append it when
  // present to avoid a trailing space like "403 ".
  const status = response.statusText
    ? `${response.status} ${response.statusText}`
    : `${response.status}`;
  return new Error(
    `Failed to upload file to ${url}: ${status}${detail ? ` — ${detail}` : ""}`,
  );
}

export async function uploadFileWithPresignedPost(
  input: PresignedPostUploadInput,
): Promise<void> {
  const formData = new FormData();
  // The presigned policy fields (key, policy, signature, etc.) must be
  // appended before the file part for S3 to accept the upload.
  for (const [key, value] of Object.entries(input.fields)) {
    formData.append(key, value);
  }
  formData.append(
    "file",
    // Streamed from disk as it is sent, instead of read into memory first.
    await openAsBlob(input.path, { type: input.contentType }),
    basename(input.path),
  );

  const response = await fetch(input.url, {
    method: "POST",
    signal: AbortSignal.timeout(30_000),
    body: formData,
  });
  if (!response.ok) {
    throw await createUploadError(input.url, response);
  }
}

/**
 * Upload files with their presigned POSTs, a chunk at a time.
 */
export async function uploadFilesWithPresignedPost(
  files: PresignedPostUploadInput[],
): Promise<void> {
  const chunks = chunk(files, UPLOAD_CHUNK_SIZE);
  debug(`Uploading ${files.length} files in ${chunks.length} chunks`);
  for (const [index, filesInChunk] of chunks.entries()) {
    const timeLabel = `Chunk ${index + 1}/${chunks.length}`;
    debugTime(timeLabel);
    await Promise.all(filesInChunk.map(uploadFileWithPresignedPost));
    debugTimeEnd(timeLabel);
  }
}
