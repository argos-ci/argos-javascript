import type { Command } from "commander";
import { unwrap } from "../../lib/api";
import { formatTestRuns } from "../../lib/format";
import { fetchPages } from "../../lib/pagination";
import { handleCliError, output, type BaseCommandOptions } from "../../lib/run";
import { resolveProjectTarget } from "../../lib/target";
import {
  jsonOption,
  limitOption,
  suiteOption,
  testInsightsProjectPathOption,
  toLimit,
  tokenOption,
  type LimitOption,
  type SuiteOption,
} from "../../options";

type ListOptions = BaseCommandOptions &
  LimitOption &
  SuiteOption & { branch?: string | undefined };

export function registerTestRunList(testRun: Command) {
  testRun
    .command("list")
    .description(
      "List a project's CI runs of Playwright and Vitest suites, newest first: duration, shards, balancing and the time it saved. Argos keeps runs for 90 days.",
    )
    .addOption(suiteOption)
    .option("--branch <name>", "Restrict to the runs of this branch")
    .addOption(limitOption)
    .addOption(tokenOption)
    .addOption(testInsightsProjectPathOption)
    .addOption(jsonOption)
    .action(async (options: ListOptions) => {
      try {
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "project",
        });
        const runs = await fetchPages(toLimit(options.limit), async (page) =>
          unwrap(
            await client.GET("/projects/{owner}/{project}/test-runs", {
              params: {
                path: { owner, project },
                query: {
                  ...page,
                  ...(options.suite ? { suite: options.suite } : {}),
                  ...(options.branch ? { branch: options.branch } : {}),
                },
              },
            }),
          ),
        );
        output(runs, options, formatTestRuns);
      } catch (error) {
        handleCliError(error, "project");
      }
    });
}
