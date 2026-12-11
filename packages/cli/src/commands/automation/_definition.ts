import { readFile } from "node:fs/promises";
import type { ArgosAPISchema } from "@argos-ci/api-client";
import { fail } from "../../lib/cli-error";

export type AutomationRuleDefinition = NonNullable<
  ArgosAPISchema.operations["createAutomationRule"]["requestBody"]
>["content"]["application/json"];

type TestAutomationActionsBody = NonNullable<
  ArgosAPISchema.operations["testAutomationActions"]["requestBody"]
>["content"]["application/json"];

export type AutomationActions = TestAutomationActionsBody["actions"];

export type DefinitionOptions = {
  definition?: string | undefined;
  definitionFile?: string | undefined;
};

export type ActionsOptions = {
  actions?: string | undefined;
  actionsFile?: string | undefined;
};

/**
 * Parse the JSON given inline (`--<flag>`) or in a file (`--<flag>-file`),
 * which are mutually exclusive, one of them required.
 */
async function resolveJsonOption(input: {
  inline: string | undefined;
  file: string | undefined;
  flag: string;
  /** The value, as an error names it: "rule definition". */
  label: string;
  /** What to say when neither option is given. */
  missing: string;
}): Promise<unknown> {
  const { inline, file, flag, label, missing } = input;

  if (inline !== undefined && file !== undefined) {
    fail(`Use either --${flag} or --${flag}-file, not both.`);
  }

  let raw: string;
  if (inline !== undefined) {
    raw = inline;
  } else if (file !== undefined) {
    try {
      raw = await readFile(file, "utf8");
    } catch (error) {
      fail(
        `Failed to read --${flag}-file "${file}": ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  } else {
    fail(`${missing} Use --${flag} <json> or --${flag}-file <path>.`);
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    fail(
      `Invalid ${label} JSON: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}

/**
 * Resolve an automation rule definition from `--definition` (inline JSON) or
 * `--definition-file` (path).
 *
 * The definition is passed through as-is: the graph, events, conditions and
 * actions are validated by the API, which owns their schemas.
 */
export async function resolveDefinition(
  options: DefinitionOptions,
): Promise<AutomationRuleDefinition> {
  return (await resolveJsonOption({
    inline: options.definition,
    file: options.definitionFile,
    flag: "definition",
    label: "rule definition",
    missing: "A rule definition is required.",
  })) as AutomationRuleDefinition;
}

/**
 * Resolve the actions to test from `--actions` (inline JSON) or
 * `--actions-file` (path): an array, each action validated by the API.
 */
export async function resolveActions(
  options: ActionsOptions,
): Promise<AutomationActions> {
  const actions = await resolveJsonOption({
    inline: options.actions,
    file: options.actionsFile,
    flag: "actions",
    label: "actions",
    missing: "Actions are required.",
  });
  if (!Array.isArray(actions)) {
    fail(
      'The actions must be a JSON array, such as [{ "type": "sendSlackMessage", "payload": { "name": "builds" } }].',
    );
  }
  return actions as AutomationActions;
}
