import { resolve } from "node:path";
import type { DiffConfig } from "@argos-ci/core";
import { DEFAULT_DIFF_PRESET } from "@argos-ci/util";
import type { Command } from "commander";

import { assertEmptyDirectory } from "../lib/download";
import { formatLocalDiff } from "../lib/format";
import { diffLocally } from "../lib/local-diff";
import { handleCliError, output } from "../lib/run";
import {
  createDiffOption,
  DEFAULT_SCREENSHOT_FILES,
  ignoreOption,
  jsonOption,
  type JsonOption,
} from "../options";

type DiffOptions = JsonOption & {
  files: string[];
  ignore?: string[] | undefined;
  diff: DiffConfig;
  output?: string | undefined;
};

export function diffCommand(program: Command) {
  program
    .command("diff")
    .description(
      "Compare screenshots with a baseline on this machine, the way Argos does. Nothing is uploaded and no token is needed",
    )
    .argument(
      "<baseline>",
      "Directory of the baseline, such as the one `argos baseline download` writes, or a single image",
    )
    .argument(
      "<screenshots>",
      "Directory of the screenshots to compare with it, or a single image",
    )
    .option(
      "-f, --files <patterns...>",
      "One or more globs matching image file paths to compare",
      [DEFAULT_SCREENSHOT_FILES],
    )
    .addOption(ignoreOption)
    .addOption(
      createDiffOption(
        "The settings of the Argos project are not read: pass them here.",
      )
        .env("ARGOS_DIFF")
        .default(DEFAULT_DIFF_PRESET),
    )
    .option(
      "-o, --output <directory>",
      "Directory to write a mask of what changed to, for each changed screenshot. Must be empty or not exist yet",
    )
    .addOption(jsonOption)
    .action(
      async (baseline: string, screenshots: string, options: DiffOptions) => {
        try {
          const directory = options.output && resolve(options.output);
          if (directory) {
            await assertEmptyDirectory(directory);
          }
          const result = await diffLocally({
            baseline: resolve(baseline),
            screenshots: resolve(screenshots),
            diff: options.diff,
            files: options.files,
            ignore: options.ignore,
            output: directory,
          });
          output(result, options, formatLocalDiff);
        } catch (error) {
          handleCliError(error);
        }
      },
    );
}
