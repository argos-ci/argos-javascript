import { Option, type Command } from "commander";
import { DIFF_PRESETS, type DiffConfig } from "@argos-ci/core";

import { rerunDiff } from "../../lib/diff-rerun";
import { formatDiffRerun } from "../../lib/format";
import { handleCliError, output, type BaseCommandOptions } from "../../lib/run";
import { resolveBuildTarget } from "../../lib/target";
import { jsonOption, projectPathOption, tokenOption } from "../../options";
import { parseDiffArgument } from "../upload";

export function registerBuildRerunDiff(build: Command) {
  build
    .command("rerun-diff")
    .description(
      "Compare a build's snapshots again with other diff settings, and list the ones that would start or stop changing. The build stays as it is.",
    )
    .argument("<buildReference>", "Build number or Argos build URL")
    .addOption(
      new Option(
        "--diff <preset|json>",
        `Diff settings to try: a preset (${DIFF_PRESETS.join(", ")}) or custom detectors as JSON`,
      )
        .argParser(parseDiffArgument)
        .makeOptionMandatory(),
    )
    .addOption(projectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action(
      async (
        reference: string,
        options: BaseCommandOptions & { diff: DiffConfig },
      ) => {
        try {
          const target = await resolveBuildTarget(reference, options, {
            auth: "project",
          });
          if (!options.json) {
            console.error(
              `Comparing the snapshots of build #${target.buildNumber} again. This can take a few minutes.`,
            );
          }
          const rerun = await rerunDiff(target, options.diff);
          output(rerun, options, (data) =>
            formatDiffRerun(data, target.buildNumber),
          );
        } catch (error) {
          handleCliError(error, "project");
        }
      },
    );
}
