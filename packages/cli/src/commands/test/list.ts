import { Option, type Command } from "commander";
import type { ArgosAPISchema } from "@argos-ci/api-client";
import { unwrap } from "../../lib/api";
import { formatTests } from "../../lib/format";
import { fetchPages } from "../../lib/pagination";
import { handleCliError, output } from "../../lib/run";
import { resolveProjectTarget } from "../../lib/target";
import {
  jsonOption,
  limitOption,
  metricsPeriodOption,
  testProjectPathOption,
  toLimit,
  toMetricsPeriod,
  tokenOption,
  type LimitOption,
  type MetricsPeriodOption,
} from "../../options";
import type { BaseCommandOptions } from "../../lib/run";

type ListOptions = BaseCommandOptions &
  MetricsPeriodOption &
  LimitOption & {
    buildName?: string | undefined;
    search?: string | undefined;
    resolution?: TestResolutionStatus | undefined;
  };

type TestResolutionStatus =
  ArgosAPISchema.components["schemas"]["TestResolutionStatus"];

const RESOLUTION_CHOICES = [
  "unresolved",
  "resolved",
  "regressed",
] as const satisfies TestResolutionStatus[];

export function registerTestList(test: Command) {
  test
    .command("list")
    .description(
      "List the snapshot tests currently running in a project, flakiest first: the project's flakiness backlog",
    )
    .option(
      "--build-name <name>",
      "Restrict to the snapshot tests of a single build name",
    )
    .option("--search <query>", "Match snapshot tests on their name")
    .addOption(
      new Option(
        "--resolution <status>",
        "Restrict to the snapshot tests with this resolution status, `regressed` to find the fixes that did not hold",
      ).choices(RESOLUTION_CHOICES),
    )
    .addOption(limitOption)
    .addOption(tokenOption)
    .addOption(testProjectPathOption)
    .addOption(metricsPeriodOption)
    .addOption(jsonOption)
    .action(async (options: ListOptions) => {
      try {
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "project",
        });
        const tests = await fetchPages(
          toLimit(options.limit),
          async (pagination) =>
            unwrap(
              await client.GET("/projects/{owner}/{project}/tests", {
                params: {
                  path: { owner, project },
                  query: {
                    ...pagination,
                    metricsPeriod: toMetricsPeriod(options.metricsPeriod),
                    ...(options.buildName
                      ? { buildName: options.buildName }
                      : {}),
                    ...(options.search ? { search: options.search } : {}),
                    ...(options.resolution
                      ? { resolution: options.resolution }
                      : {}),
                  },
                },
              }),
            ),
        );
        output(tests, options, formatTests);
      } catch (error) {
        handleCliError(error, "project");
      }
    });
}
