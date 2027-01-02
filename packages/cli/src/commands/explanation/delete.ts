import type { Command } from "commander";
import { unwrap } from "../../lib/api";
import { runBuildAction, type BaseCommandOptions } from "../../lib/run";
import { jsonOption, projectPathOption, tokenOption } from "../../options";

export function registerExplanationDelete(explanation: Command) {
  explanation
    .command("delete")
    .description("Delete an explanation (author only)")
    .argument(
      "<buildReference>",
      "Build the explanation was written on: its number or Argos URL",
    )
    .argument("<explanationId>", "ID of the explanation")
    .addOption(tokenOption)
    .addOption(projectPathOption)
    .addOption(jsonOption)
    .action(
      (reference: string, explanationId: string, options: BaseCommandOptions) =>
        runBuildAction({
          reference,
          options,
          auth: "user",
          handler: async ({ client, owner, project, buildNumber }) =>
            unwrap(
              await client.DELETE(
                "/projects/{owner}/{project}/builds/{buildNumber}/explanations/{explanationId}",
                {
                  params: {
                    path: { owner, project, buildNumber, explanationId },
                  },
                },
              ),
            ),
          format: ({ id }) => `Explanation #${id} deleted.`,
        }),
    );
}
