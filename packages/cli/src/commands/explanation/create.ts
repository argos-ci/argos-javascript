import type { Command } from "commander";
import { unwrap } from "../../lib/api";
import { formatExplanation } from "../../lib/format";
import { runBuildAction, type BaseCommandOptions } from "../../lib/run";
import { jsonOption, projectPathOption, tokenOption } from "../../options";
import { addExplanationOptions, type ExplanationOptions } from "./_options";

export function registerExplanationCreate(explanation: Command) {
  const command = explanation
    .command("create")
    .description(
      "Explain why some changes of a build happened. Write one explanation per cause, covering every change it accounts for. It approves nothing",
    )
    .argument("<buildReference>", "Build number or Argos build URL");
  addExplanationOptions(command, { mandatory: true })
    .addOption(tokenOption)
    .addOption(projectPathOption)
    .addOption(jsonOption)
    .action(
      (reference: string, options: BaseCommandOptions & ExplanationOptions) =>
        runBuildAction({
          reference,
          options,
          auth: "user",
          handler: async ({ client, owner, project, buildNumber }) =>
            unwrap(
              await client.POST(
                "/projects/{owner}/{project}/builds/{buildNumber}/explanations",
                {
                  params: { path: { owner, project, buildNumber } },
                  body: {
                    verdict: options.verdict,
                    reason: options.reason,
                    screenshotDiffIds: options.diff,
                  },
                },
              ),
            ),
          format: formatExplanation,
        }),
    );
}
