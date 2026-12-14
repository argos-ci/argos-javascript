import type { ArgosAPISchema } from "@argos-ci/api-client";
import { fail } from "../../lib/cli-error";
import { readJsonInlineOrFile } from "../../lib/inline-or-file";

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
 * Resolve an automation rule definition from `--definition` (inline JSON) or
 * `--definition-file` (path).
 *
 * The definition is passed through as-is: the graph, events, conditions and
 * actions are validated by the API, which owns their schemas.
 */
export async function resolveDefinition(
  options: DefinitionOptions,
): Promise<AutomationRuleDefinition> {
  return (await readJsonInlineOrFile({
    flag: "definition",
    inline: options.definition,
    file: options.definitionFile,
    label: "rule definition",
  })) as AutomationRuleDefinition;
}

/**
 * Resolve the actions to test from `--actions` (inline JSON) or
 * `--actions-file` (path): an array, each action validated by the API.
 */
export async function resolveActions(
  options: ActionsOptions,
): Promise<AutomationActions> {
  const actions = await readJsonInlineOrFile({
    flag: "actions",
    inline: options.actions,
    file: options.actionsFile,
    label: "actions",
  });
  if (!Array.isArray(actions)) {
    fail(
      'The actions must be a JSON array, such as [{ "type": "sendSlackMessage", "payload": { "name": "builds" } }].',
    );
  }
  return actions as AutomationActions;
}
