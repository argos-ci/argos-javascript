import { Option, type Command } from "commander";
import { unwrap } from "../../lib/api";
import {
  formatTestCaseRanking,
  type TestCaseRankingName,
} from "../../lib/format";
import { handleCliError, output, type BaseCommandOptions } from "../../lib/run";
import { resolveProjectTarget } from "../../lib/target";
import {
  jsonOption,
  suiteOption,
  testInsightsProjectPathOption,
  tokenOption,
  type SuiteOption,
} from "../../options";

type ListOptions = BaseCommandOptions &
  SuiteOption & {
    ranking: TestCaseRankingName;
    variant?: string | undefined;
  };

const RANKING_CHOICES = [
  "slowest-files",
  "slowest-tests",
  "flaky",
  "failing",
] as const satisfies TestCaseRankingName[];

export function registerTestCaseList(testCase: Command) {
  testCase
    .command("list")
    .description(
      "Rank a project's Playwright and Vitest tests over the last 30 days, as the Test insights page does. Lists the first 50.",
    )
    .addOption(
      new Option(
        "--ranking <ranking>",
        "`slowest-files` or `slowest-tests` by mean duration, `flaky` for the tests that passed on a retry, `failing` for the ones that failed on every attempt",
      )
        .choices(RANKING_CHOICES)
        .makeOptionMandatory(),
    )
    .addOption(suiteOption)
    .option(
      "--variant <name>",
      "Restrict to one Playwright or Vitest project, such as a browser, as `argos test-case variants` lists them",
    )
    .addOption(tokenOption)
    .addOption(testInsightsProjectPathOption)
    .addOption(jsonOption)
    .action(async (options: ListOptions) => {
      try {
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "project",
        });
        const ranking = unwrap(
          await client.GET("/projects/{owner}/{project}/test-cases", {
            params: {
              path: { owner, project },
              query: {
                ranking: options.ranking,
                ...(options.suite ? { suite: options.suite } : {}),
                ...(options.variant ? { variant: options.variant } : {}),
              },
            },
          }),
        );
        output(ranking, options, (data) =>
          formatTestCaseRanking(data, options.ranking),
        );
      } catch (error) {
        handleCliError(error, "project");
      }
    });
}
