import { openAsBlob } from "node:fs";
import { basename } from "node:path";
import pRetry, { AbortError } from "p-retry";
import { debug, debugTime, debugTimeEnd } from "./debug";

/** Files uploaded to S3 at once. */
const UPLOAD_CONCURRENCY = 10;

/** Retries of a failed upload, after the first attempt. */
const UPLOAD_RETRIES = 3;

const DEFAULT_TIMEOUT = 30_000;
const DEFAULT_MIN_TIMEOUT = 1_000;

export interface PresignedPostUploadInput {
  url: string;
  fields: Record<string, string>;
  path: string;
  contentType: string;
}

export interface UploadOptions {
  /** Abort the upload, retries included. */
  signal?: AbortSignal;
  /** Wait before the first retry, doubled for each retry after it. */
  minTimeout?: number;
  /** Time an attempt gets before it is aborted. */
  timeout?: number;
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
 * failure instead of a generic HTTP status. Both are missing when the body
 * cannot be read or does not look like an S3 error document.
 */
async function readS3Error(
  response: Response,
): Promise<{ code?: string; message?: string }> {
  try {
    const body = await response.text();
    // Trim captures: pretty-printed XML can leave whitespace/newlines around
    // the inner text. `[\s\S]` matches across lines in case the value wraps.
    return {
      code: body.match(/<Code>([\s\S]*?)<\/Code>/)?.[1]?.trim(),
      message: body.match(/<Message>([\s\S]*?)<\/Message>/)?.[1]?.trim(),
    };
  } catch {
    return {};
  }
}

/**
 * Build an error for a failed upload, including the S3 error details when
 * available so the user can understand why the upload was rejected. It is an
 * `AbortError`, which p-retry does not retry, when posting the same file again
 * would fail the same way.
 */
async function createUploadError(
  url: string,
  response: Response,
): Promise<Error> {
  const { code, message } = await readS3Error(response);
  const detail = code && message ? `${code}: ${message}` : message || code;
  // `statusText` is often empty in Node (e.g. HTTP/2), so only append it when
  // present to avoid a trailing space like "403 ".
  const status = response.statusText
    ? `${response.status} ${response.statusText}`
    : `${response.status}`;
  const error = new Error(
    `Failed to upload file to ${url}: ${status}${detail ? ` — ${detail}` : ""}`,
  );
  // S3 answers `400 RequestTimeout` when the body stopped arriving and it
  // closed the connection: a network blip, like a 5xx.
  return response.status >= 500 || code === "RequestTimeout"
    ? error
    : new AbortError(error);
}

/**
 * Describe an error for the debug output. A network error only says `fetch
 * failed`: its cause says what happened, such as `ECONNRESET`.
 */
function describeError(error: Error): string {
  return error.cause instanceof Error
    ? `${error.message} (${error.cause.message})`
    : error.message;
}

async function postFile(
  input: PresignedPostUploadInput,
  file: Blob,
  signal: AbortSignal,
): Promise<void> {
  const formData = new FormData();
  // The presigned policy fields (key, policy, signature, etc.) must be
  // appended before the file part for S3 to accept the upload.
  for (const [key, value] of Object.entries(input.fields)) {
    formData.append(key, value);
  }
  formData.append("file", file, basename(input.path));

  const response = await fetch(input.url, {
    method: "POST",
    signal,
    body: formData,
  });
  if (!response.ok) {
    throw await createUploadError(input.url, response);
  }
}

/**
 * Upload a file with its presigned POST, retrying with backoff when S3 or the
 * network fails. Posting the same file to the same key again is safe.
 */
export async function uploadFileWithPresignedPost(
  input: PresignedPostUploadInput,
  options: UploadOptions = {},
): Promise<void> {
  const {
    signal,
    minTimeout = DEFAULT_MIN_TIMEOUT,
    timeout = DEFAULT_TIMEOUT,
  } = options;
  // Streamed from disk as it is sent, instead of read into memory first. The
  // blob reads the file again for each attempt, and opening it once means a
  // file that cannot be read fails at once instead of being retried.
  const file = await openAsBlob(input.path, { type: input.contentType });

  await pRetry(
    () => {
      const timeoutSignal = AbortSignal.timeout(timeout);
      return postFile(
        input,
        file,
        signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal,
      );
    },
    {
      retries: UPLOAD_RETRIES,
      minTimeout,
      // Spread out the retries of the files uploaded together, so that they do
      // not all hit S3 again at the same moment, e.g. when it asks to slow down.
      randomize: true,
      signal,
      // p-retry gives up on its own on an `AbortError` and on a `TypeError`
      // that is not a network error, and asks about the rest: a network error
      // such as `fetch failed`, an attempt that timed out, or S3 failing on its
      // side. Logged here rather than in `onFailedAttempt`, which runs whether
      // or not the upload is retried.
      shouldRetry: ({ error, retriesLeft, retryDelay }) => {
        // p-retry gives up right after asking, so say nothing.
        if (signal?.aborted) {
          return false;
        }
        debug(
          `Failed to upload ${input.path}: ${describeError(error)}, retrying in ${retryDelay}ms (${retriesLeft} left)`,
        );
        return true;
      },
    },
  );
}

/**
 * Upload files with their presigned POSTs, `UPLOAD_CONCURRENCY` at a time.
 */
export async function uploadFilesWithPresignedPost(
  files: PresignedPostUploadInput[],
  options: Omit<UploadOptions, "signal"> = {},
): Promise<void> {
  debug(`Uploading ${files.length} files`);
  const timeLabel = `Upload of ${files.length} files`;
  debugTime(timeLabel);
  // Each worker takes the next file as soon as it is done with its own, so a
  // file waiting to be retried holds up its own slot only.
  let next = 0;
  const controller = new AbortController();
  const work = async () => {
    while (next < files.length) {
      await uploadFileWithPresignedPost(files[next++]!, {
        ...options,
        signal: controller.signal,
      });
    }
  };
  try {
    await Promise.all(
      Array.from({ length: Math.min(UPLOAD_CONCURRENCY, files.length) }, work),
    );
  } catch (error) {
    // Once a file has failed for good, so has the upload: stop the other
    // files, retries included, instead of letting them hold the process up.
    // They fail with the same error.
    controller.abort(error);
    throw error;
  }
  debugTimeEnd(timeLabel);
}
