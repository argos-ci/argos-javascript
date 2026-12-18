import type { Command } from "commander";
import { unwrap } from "../lib/api";
import { formatTestInsights } from "../lib/format";
import { handleCliError, output, type BaseCommandOptions } from "../lib/run";
import { resolveProjectTarget } from "../lib/target";
import { checkTimeZone } from "../lib/time-zone";
import {
  jsonOption,
  suiteOption,
  testInsightsProjectPathOption,
  tokenOption,
  type SuiteOption,
} from "../options";

type TestInsightsOptions = BaseCommandOptions &
  SuiteOption & { timeZone?: string | undefined };

export function testInsightsCommand(program: Command) {
  program
    .command("test-insights")
    .description(
      "Fetch how long each Playwright and Vitest suite of a project takes in CI over the last 30 days, and the time balancing its shards saves or would save",
    )
    .addOption(suiteOption)
    .option(
      "--time-zone <iana>",
      "IANA time zone that days and months start in, such as Europe/Paris, for the time saved this month. Defaults to UTC. The Test insights page uses your browser's time zone.",
    )
    .addOption(tokenOption)
    .addOption(testInsightsProjectPathOption)
    .addOption(jsonOption)
    .action(async (options: TestInsightsOptions) => {
      try {
        const timeZone = options.timeZone ?? "UTC";
        checkTimeZone(timeZone);
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "project",
        });
        const insights = unwrap(
          await client.GET("/projects/{owner}/{project}/test-insights", {
            params: {
              path: { owner, project },
              query: {
                timeZone,
                ...(options.suite ? { suite: options.suite } : {}),
              },
            },
          }),
        );
        output(insights, options, (data) =>
          formatTestInsights(data, {
            project: `${owner}/${project}`,
            timeZone,
            suite: options.suite,
          }),
        );
      } catch (error) {
        handleCliError(error, "project");
      }
    });
}
