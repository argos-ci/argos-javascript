import type { Command } from "commander";
import { InvalidArgumentError, Option } from "commander";
import { parseDiff, upload, type DiffConfig } from "@argos-ci/core";
import ora from "ora";
import {
  buildNameOption,
  parallelNonceOption,
  projectOption,
  tokenOption,
  type BuildNameOption,
  type ParallelNonceOption,
  type ProjectOption,
  type TokenOption,
} from "../options";

type UploadOptions = BuildNameOption &
  ParallelNonceOption &
  ProjectOption &
  TokenOption & {
    files?: string[] | undefined;
    ignore?: string[] | undefined;
    mode?: "ci" | "monitoring" | undefined;
    parallel?: boolean | undefined;
    parallelTotal?: number | undefined;
    parallelIndex?: number | undefined;
    referenceBranch?: string | undefined;
    referenceCommit?: string | undefined;
    diff?: DiffConfig | undefined;
    subset?: boolean | undefined;
    ignoreUploadFailures?: boolean | undefined;
  };

/**
 * Where `--ignore-upload-failures` comes from, or `null` when upload failures
 * should fail the command.
 */
export function getIgnoreUploadFailuresSource(
  options: Pick<UploadOptions, "ignoreUploadFailures">,
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  if (options.ignoreUploadFailures) {
    return "--ignore-upload-failures";
  }
  // Read like the core reads its boolean variables, such as `ARGOS_SUBSET`:
  // any value but an empty one or "false".
  const envValue = env.ARGOS_IGNORE_UPLOAD_FAILURES;
  if (!!envValue && envValue.toLowerCase() !== "false") {
    return "ARGOS_IGNORE_UPLOAD_FAILURES";
  }
  return null;
}

/**
 * Read `--diff`, failing before the upload starts when it is invalid.
 */
export function parseDiffArgument(value: string): DiffConfig {
  try {
    return parseDiff(value);
  } catch (error) {
    throw new InvalidArgumentError(
      error instanceof Error ? error.message : String(error),
    );
  }
}

export function uploadCommand(program: Command) {
  program
    .command("upload")
    .argument("<directory>", "Directory to upload")
    .description("Upload screenshots to Argos")
    .option(
      "-f, --files <patterns...>",
      "One or more globs matching image file paths to upload",
      "**/*.{png,jpg,jpeg}",
    )
    .option(
      "-i, --ignore <patterns...>",
      'One or more globs matching image file paths to ignore (ex: "**/*.png **/diff.jpg")',
    )
    .addOption(tokenOption)
    .addOption(projectOption)
    .addOption(buildNameOption)
    .addOption(
      new Option(
        "--mode <string>",
        "Mode of comparison applied. CI for visual regression testing, monitoring for visual monitoring.",
      )
        .default("ci")
        .choices(["ci", "monitoring"]),
    )
    .addOption(
      new Option(
        "--parallel",
        "Enable parallel mode. Run multiple Argos builds and combine them at the end.\nCan also be set via the ARGOS_PARALLEL environment variable.",
      ),
    )
    .addOption(
      new Option(
        "--parallel-total <number>",
        "The number of parallel nodes being ran",
      ),
    )
    .addOption(parallelNonceOption)
    .addOption(
      new Option(
        "--parallel-index <number>",
        "The index of the parallel node being ran (must be at least 1)",
      ),
    )
    .addOption(
      new Option(
        "--reference-branch <string>",
        "Branch used as baseline for screenshot comparison",
      ),
    )
    .addOption(
      new Option(
        "--reference-commit <string>",
        "Commit used as baseline for screenshot comparison",
      ),
    )
    .addOption(
      new Option(
        "--diff <preset|json>",
        'How screenshots are compared with their baseline, unless one sets its own: a preset ("strict", "sensitive", "standard", "tolerant" or "relaxed") or custom detectors as JSON.\nDefaults to the project settings.\nCan also be set via the ARGOS_DIFF environment variable.',
      ).argParser(parseDiffArgument),
    )
    .addOption(
      new Option(
        "--subset",
        "Whether this build contains only a subset of screenshots.\nThis is useful when a build is created from an incomplete test suite where some tests are skipped.\nCan also be set via the ARGOS_SUBSET environment variable.",
      ),
    )
    .addOption(
      new Option(
        "--ignore-upload-failures",
        "Exit successfully when the upload fails, after logging the error.\nThis is useful to keep CI green when Argos can't be reached or the project isn't set up yet.\nCan also be set via the ARGOS_IGNORE_UPLOAD_FAILURES environment variable.",
      ),
    )
    .action(async (directory: string, options: UploadOptions) => {
      const spinner = ora("Uploading screenshots").start();
      try {
        const parallel = (() => {
          if (!options.parallel) {
            return undefined;
          }
          if (!options.parallelNonce) {
            spinner.fail("--parallel-nonce is required if --parallel is set");
            process.exit(1);
          }
          if (!options.parallelTotal) {
            spinner.fail("--parallel-total is required if --parallel is set");
            process.exit(1);
          }
          return {
            nonce: options.parallelNonce,
            total: options.parallelTotal,
            index: options.parallelIndex,
          };
        })();
        const result = await upload({
          token: options.token,
          project: options.project,
          root: directory,
          buildName: options.buildName,
          files: options.files,
          ignore: options.ignore,
          parallel,
          referenceBranch: options.referenceBranch,
          referenceCommit: options.referenceCommit,
          mode: options.mode,
          diff: options.diff,
          subset: options.subset,
        });
        spinner.succeed(`Build created: ${result.build.url}`);
      } catch (error) {
        if (error instanceof Error) {
          spinner.fail(`Build failed: ${error.message}`);
          console.error(error.stack);
        } else {
          spinner.fail("Build failed");
        }
        const ignoreSource = getIgnoreUploadFailuresSource(options);
        if (ignoreSource) {
          console.warn(`⚠️  Upload failure ignored due to ${ignoreSource}`);
          return;
        }
        process.exit(1);
      }
    });
}
