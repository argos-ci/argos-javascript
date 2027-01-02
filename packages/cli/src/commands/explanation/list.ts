import type { Command } from "commander";
import { unwrap } from "../../lib/api";
import { formatExplanations } from "../../lib/format";
import { runBuildAction, type BaseCommandOptions } from "../../lib/run";
import { buildProjectPathOption, jsonOption, tokenOption } from "../../options";

export function registerExplanationList(explanation: Command) {
  explanation
    .command("list")
    .description(
      "List the explanations of a build's changes, and the changes no explanation covers",
    )
    .argument("<buildReference>", "Build number or Argos build URL")
    .addOption(tokenOption)
    .addOption(buildProjectPathOption)
    .addOption(jsonOption)
    .action((reference: string, options: BaseCommandOptions) =>
      runBuildAction({
        reference,
        options,
        auth: "project",
        handler: async ({ client, owner, project, buildNumber }) =>
          unwrap(
            await client.GET(
              "/projects/{owner}/{project}/builds/{buildNumber}/explanations",
              { params: { path: { owner, project, buildNumber } } },
            ),
          ),
        format: formatExplanations,
      }),
    );
}
