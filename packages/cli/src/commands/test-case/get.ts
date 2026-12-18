import type { Command } from "commander";
import { unwrap } from "../../lib/api";
import { formatTestCase } from "../../lib/format";
import { handleCliError, output, type BaseCommandOptions } from "../../lib/run";
import { resolveProjectTarget } from "../../lib/target";
import {
  jsonOption,
  testInsightsProjectPathOption,
  tokenOption,
} from "../../options";

export const testCaseIdArgument = [
  "<testCaseId>",
  "Test ID, as `argos test-case list` gives it",
] as const;

export function registerTestCaseGet(testCase: Command) {
  testCase
    .command("get")
    .description(
      "Fetch a Playwright or Vitest test, or a test file, with its runs, mean duration, flaky rate and failure rate over the last 90 days, day by day",
    )
    .argument(...testCaseIdArgument)
    .addOption(tokenOption)
    .addOption(testInsightsProjectPathOption)
    .addOption(jsonOption)
    .action(async (testCaseId: string, options: BaseCommandOptions) => {
      try {
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "project",
        });
        const result = unwrap(
          await client.GET(
            "/projects/{owner}/{project}/test-cases/{testCaseId}",
            { params: { path: { owner, project, testCaseId } } },
          ),
        );
        output(result, options, formatTestCase);
      } catch (error) {
        handleCliError(error, "project");
      }
    });
}
