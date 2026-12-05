import type { Command } from "commander";

import { unwrap } from "../../lib/api";
import { formatTestResolution } from "../../lib/format";
import { handleCliError, output, type BaseCommandOptions } from "../../lib/run";
import { resolveProjectTarget } from "../../lib/target";
import { jsonOption, testProjectPathOption, tokenOption } from "../../options";

const TEST_ID_DESCRIPTION =
  "Test ID, taken from a diff's `test.id` (see `argos build snapshots`)";

type ResolveOptions = BaseCommandOptions & { commit?: string | undefined };

/**
 * Register `test resolve`. Acts as a user, so it needs a personal access
 * token, and the project comes from `--project` or `ARGOS_PROJECT` since a test
 * id does not carry the account slug.
 */
export function registerTestResolve(test: Command) {
  test
    .command("resolve")
    .description(
      "Mark a flaky test as fixed. Argos marks it as regressed, and notifies the users following it, when a later reference build containing the fix captures one of its recurring changes again",
    )
    .argument("<testId>", TEST_ID_DESCRIPTION)
    .option(
      "--commit <sha>",
      "Full SHA of the commit carrying the fix: only reference builds containing it can regress the test. Without it, any reference build from now on can",
    )
    .addOption(tokenOption)
    .addOption(testProjectPathOption)
    .addOption(jsonOption)
    .action(async (testId: string, options: ResolveOptions) => {
      try {
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "user",
        });
        const result = unwrap(
          await client.POST(
            "/projects/{owner}/{project}/tests/{testId}/resolve",
            {
              params: { path: { owner, project, testId } },
              body: options.commit ? { commit: options.commit } : {},
            },
          ),
        );
        output(result, options, formatTestResolution);
      } catch (error) {
        handleCliError(error, "user");
      }
    });
}

/** Register `test unresolve`, which acts as a user like `test resolve`. */
export function registerTestUnresolve(test: Command) {
  test
    .command("unresolve")
    .description(
      "Mark a test as not fixed: Argos stops watching it for regressions",
    )
    .argument("<testId>", TEST_ID_DESCRIPTION)
    .addOption(tokenOption)
    .addOption(testProjectPathOption)
    .addOption(jsonOption)
    .action(async (testId: string, options: BaseCommandOptions) => {
      try {
        const { client, owner, project } = await resolveProjectTarget(options, {
          auth: "user",
        });
        const result = unwrap(
          await client.POST(
            "/projects/{owner}/{project}/tests/{testId}/unresolve",
            { params: { path: { owner, project, testId } } },
          ),
        );
        output(result, options, formatTestResolution);
      } catch (error) {
        handleCliError(error, "user");
      }
    });
}
