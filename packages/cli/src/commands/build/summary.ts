import { Option, type Command } from "commander";
import { fetchBuildSummary } from "../../lib/build";
import { formatBuildSummary } from "../../lib/format";
import { runBuildAction, type BaseCommandOptions } from "../../lib/run";
import {
  buildProjectPathOption,
  jsonOption,
  toLimit,
  tokenOption,
  type LimitOption,
} from "../../options";

export function registerBuildSummary(build: Command) {
  build
    .command("summary")
    .description(
      "Summarize what changed in a build, to review it: changes that look alike together, where each one changed, its text diff, its flakiness and an earlier build with the same changes",
    )
    .argument("<buildReference>", "Build number or Argos build URL")
    .addOption(
      new Option(
        "--limit <number>",
        "Maximum number of groups of changes to fetch, in the order of the build page",
      ).default("20"),
    )
    .addOption(tokenOption)
    .addOption(buildProjectPathOption)
    .addOption(jsonOption)
    .action((reference: string, options: BaseCommandOptions & LimitOption) =>
      runBuildAction({
        reference,
        options,
        auth: "project",
        handler: (target) =>
          fetchBuildSummary(target, { limit: toLimit(options.limit) }),
        format: formatBuildSummary,
      }),
    );
}
