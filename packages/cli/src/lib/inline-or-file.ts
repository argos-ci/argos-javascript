import { readFile } from "node:fs/promises";
import { fail } from "./cli-error";

type InlineOrFileInput = {
  /** The inline option's name; the file one adds `-file`: `body`, `body-file`. */
  flag: string;
  inline: string | undefined;
  file: string | undefined;
};

/**
 * Read a value given inline (`--<flag>`) or from a file (`--<flag>-file`),
 * which are mutually exclusive. Undefined when neither is given.
 */
export async function readInlineOrFile(
  input: InlineOrFileInput,
): Promise<string | undefined> {
  const { flag, inline, file } = input;

  if (inline !== undefined && file !== undefined) {
    fail(`Use either --${flag} or --${flag}-file, not both.`);
  }

  if (inline !== undefined) {
    return inline;
  }

  if (file === undefined) {
    return undefined;
  }

  try {
    return await readFile(file, "utf8");
  } catch (error) {
    fail(
      `Failed to read --${flag}-file "${file}": ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}

/**
 * Parse the JSON given inline (`--<flag>`) or from a file (`--<flag>-file`),
 * one of them required.
 */
export async function readJsonInlineOrFile(
  input: InlineOrFileInput & {
    /** The value, as errors name it: "rule definition". */
    label: string;
  },
): Promise<unknown> {
  const { flag, label } = input;
  const raw = await readInlineOrFile(input);
  if (raw === undefined) {
    fail(`Pass the ${label} with --${flag} <json> or --${flag}-file <path>.`);
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    fail(
      `Invalid ${label} JSON: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}
