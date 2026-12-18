import type { Command } from "commander";
import { unwrap } from "../../lib/api";
import { formatTestCaseVariants } from "../../lib/format";
import { handleCliError, output, type BaseCommandOptions } from "../../lib/run";
import { resolveProjectTarget } from "../../lib/target";
import {
  jsonOption,
  suiteOption,
  testInsightsProjectPathOption,
  tokenOption,
  type SuiteOption,
} from "../../options";

export function registerTestCaseVariants(testCase: Command) {
  testCase
    .command("variants")
    .description(
      "List the Playwright or Vitest projects, such as browsers, a project's tests ran in over the last 30 days: the values `test-case list --variant` takes",
    )
    .addOption(suiteOption)
    .addOption(tokenOption)
    .addOption(testInsightsProjectPathOption)
    .addOption(jsonOption)
    .action(async (options: BaseCommandOptions & SuiteOption) => {
      try {
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "project",
        });
        const { variants } = unwrap(
          await client.GET("/projects/{owner}/{project}/test-case-variants", {
            params: {
              path: { owner, project },
              query: options.suite ? { suite: options.suite } : {},
            },
          }),
        );
        output(variants, options, formatTestCaseVariants);
      } catch (error) {
        handleCliError(error, "project");
      }
    });
}
