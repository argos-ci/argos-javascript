import { fail } from "./cli-error";
import { readInlineOrFile } from "./inline-or-file";

export type BodyOptions = {
  body?: string | undefined;
  bodyFile?: string | undefined;
};

/**
 * Resolve the Markdown body of a comment or review from the mutually-exclusive
 * `--body` (inline) and `--body-file` (path) options.
 *
 * The Argos API also accepts a rich-text JSON document, but that form is only
 * needed for `@mentions` (which require user ids); the CLI exposes Markdown
 * only, which the API converts server-side.
 */
export async function resolveBody(
  options: BodyOptions,
  { required = false }: { required?: boolean } = {},
): Promise<string | undefined> {
  const body = await readInlineOrFile({
    flag: "body",
    inline: options.body,
    file: options.bodyFile,
  });

  if (body !== undefined) {
    return body;
  }

  if (required) {
    fail(
      "A comment body is required. Use --body <markdown> or --body-file <path>.",
    );
  }

  return undefined;
}
