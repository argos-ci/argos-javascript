import type { Command } from "commander";

import { unwrap } from "../../lib/api";
import { formatTestResolution } from "../../lib/format";
import { jsonOption, testProjectPathOption, tokenOption } from "../../options";
import { runProjectAction, type ProjectCommandOptions } from "../project/_run";

const TEST_ID_DESCRIPTION =
  "Snapshot test ID, taken from a diff's `test.id` (see `argos build snapshots`)";

/**
 * Register `test resolve`. Acts as a user, so it needs a personal access
 * token, and the project comes from `--project` or `ARGOS_PROJECT` since a test
 * id does not carry the account slug.
 */
export function registerTestResolve(test: Command) {
  test
    .command("resolve")
    .description(
      "Mark a flaky snapshot test as fixed. Argos marks it as regressed, and notifies the users following it, when a later reference build containing the fix shows it flaking again",
    )
    .argument("<testId>", TEST_ID_DESCRIPTION)
    .option(
      "--commit <sha>",
      "Full SHA of the commit carrying the fix: only reference builds containing it can regress the snapshot test. Without it, any reference build from now on can",
    )
    .addOption(tokenOption)
    .addOption(testProjectPathOption)
    .addOption(jsonOption)
    .action(
      (
        testId: string,
        options: ProjectCommandOptions & { commit?: string | undefined },
      ) =>
        runProjectAction({
          options,
          auth: "user",
          format: formatTestResolution,
          handler: async ({ client, owner, project }) =>
            unwrap(
              await client.POST(
                "/projects/{owner}/{project}/tests/{testId}/resolve",
                {
                  params: { path: { owner, project, testId } },
                  body: options.commit ? { commit: options.commit } : {},
                },
              ),
            ),
        }),
    );
}

/** Register `test unresolve`, which acts as a user like `test resolve`. */
export function registerTestUnresolve(test: Command) {
  test
    .command("unresolve")
    .description(
      "Mark a snapshot test as not fixed: Argos stops watching it for regressions",
    )
    .argument("<testId>", TEST_ID_DESCRIPTION)
    .addOption(tokenOption)
    .addOption(testProjectPathOption)
    .addOption(jsonOption)
    .action((testId: string, options: ProjectCommandOptions) =>
      runProjectAction({
        options,
        auth: "user",
        format: formatTestResolution,
        handler: async ({ client, owner, project }) =>
          unwrap(
            await client.POST(
              "/projects/{owner}/{project}/tests/{testId}/unresolve",
              { params: { path: { owner, project, testId } } },
            ),
          ),
      }),
    );
}
