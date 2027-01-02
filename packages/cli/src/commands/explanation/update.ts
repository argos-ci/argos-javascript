import type { Command } from "commander";
import { unwrap } from "../../lib/api";
import { fail } from "../../lib/cli-error";
import { formatExplanation } from "../../lib/format";
import { runBuildAction, type BaseCommandOptions } from "../../lib/run";
import { jsonOption, projectPathOption, tokenOption } from "../../options";
import { addExplanationOptions, type ExplanationOptions } from "./_options";

export function registerExplanationUpdate(explanation: Command) {
  const command = explanation
    .command("update")
    .description(
      "Change the verdict, the reason or the diffs of an explanation (author only). What you leave out stays as it is",
    )
    .argument(
      "<buildReference>",
      "Build the explanation was written on: its number or Argos URL",
    )
    .argument("<explanationId>", "ID of the explanation");
  addExplanationOptions(command, { mandatory: false })
    .addOption(tokenOption)
    .addOption(projectPathOption)
    .addOption(jsonOption)
    .action(
      (
        reference: string,
        explanationId: string,
        options: BaseCommandOptions & Partial<ExplanationOptions>,
      ) =>
        runBuildAction({
          reference,
          options,
          auth: "user",
          handler: async ({ client, owner, project, buildNumber }) => {
            const { verdict, reason, diff } = options;
            if (!verdict && reason === undefined && !diff) {
              fail("Nothing to update. Pass --verdict, --reason or --diff.");
            }
            return unwrap(
              await client.PATCH(
                "/projects/{owner}/{project}/builds/{buildNumber}/explanations/{explanationId}",
                {
                  params: {
                    path: { owner, project, buildNumber, explanationId },
                  },
                  body: { verdict, reason, screenshotDiffIds: diff },
                },
              ),
            );
          },
          format: formatExplanation,
        }),
    );
}
