import { Option, type Command } from "commander";
import type { ArgosAPISchema } from "@argos-ci/api-client";
import { unwrap } from "../../lib/api";
import { formatTestCaseRuns } from "../../lib/format";
import { fetchPages } from "../../lib/pagination";
import { handleCliError, output, type BaseCommandOptions } from "../../lib/run";
import { resolveProjectTarget } from "../../lib/target";
import {
  jsonOption,
  limitOption,
  testInsightsProjectPathOption,
  toLimit,
  tokenOption,
  type LimitOption,
} from "../../options";
import { testCaseIdArgument } from "./get";

type TestCaseResult =
  ArgosAPISchema.components["schemas"]["TestCaseRun"]["result"];

const RESULT_CHOICES = [
  "passed",
  "failed",
  "flaky",
  "skipped",
] as const satisfies TestCaseResult[];

type RunsOptions = BaseCommandOptions &
  LimitOption & { result?: TestCaseResult | undefined };

export function registerTestCaseRuns(testCase: Command) {
  testCase
    .command("runs")
    .description(
      "List the runs of a Playwright or Vitest test, or of a test file, over the last 90 days, newest first: result, duration, attempts, suite, branch, commit and CI run",
    )
    .argument(...testCaseIdArgument)
    .addOption(
      new Option(
        "--result <result>",
        "Restrict to the runs with this result: `passed` on the first attempt, `flaky` when it passed on a retry, `failed` when every attempt failed, `skipped`",
      ).choices(RESULT_CHOICES),
    )
    .addOption(limitOption)
    .addOption(tokenOption)
    .addOption(testInsightsProjectPathOption)
    .addOption(jsonOption)
    .action(async (testCaseId: string, options: RunsOptions) => {
      try {
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "project",
        });
        const runs = await fetchPages(toLimit(options.limit), async (page) =>
          unwrap(
            await client.GET(
              "/projects/{owner}/{project}/test-cases/{testCaseId}/runs",
              {
                params: {
                  path: { owner, project, testCaseId },
                  query: {
                    ...page,
                    ...(options.result ? { result: options.result } : {}),
                  },
                },
              },
            ),
          ),
        );
        output(runs, options, formatTestCaseRuns);
      } catch (error) {
        handleCliError(error, "project");
      }
    });
}
