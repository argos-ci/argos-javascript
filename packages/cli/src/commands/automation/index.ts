import { Option, type Command } from "commander";
import type { ArgosAPISchema } from "@argos-ci/api-client";
import { unwrap, unwrapEmpty } from "../../lib/api";
import {
  formatAutomationActionTargets,
  formatAutomationEmailAddress,
  formatAutomationRule,
  formatAutomationRules,
  formatAutomationRuns,
  formatAutomationTest,
} from "../../lib/format";
import { fetchPages } from "../../lib/pagination";
import {
  jsonOption,
  limitOption,
  managedProjectPathOption,
  toLimit,
  tokenOption,
  type LimitOption,
} from "../../options";
import type { ProjectTarget } from "../../lib/target";
import { runProjectAction, type ProjectCommandOptions } from "../project/_run";
import {
  resolveActions,
  resolveDefinition,
  type ActionsOptions,
  type DefinitionOptions,
} from "./_definition";

type AutomationEvent = ArgosAPISchema.components["schemas"]["AutomationEvent"];

// A record rather than an array so the build fails when the API adds an event
// this list misses: `--event` must never reject an event the API accepts.
const AUTOMATION_EVENT_SET: Record<AutomationEvent, true> = {
  "build.completed": true,
  "build.reviewed": true,
  "test.regressed": true,
  schedule: true,
};

const AUTOMATION_EVENTS = Object.keys(
  AUTOMATION_EVENT_SET,
) as AutomationEvent[];

const ACTIVE_CHOICES = ["true", "false"] as const;

const RULE_ID_DESCRIPTION = "Rule ID, taken from `argos automation list`";

const definitionOption = new Option(
  "--definition <json>",
  "Rule definition as JSON: `name` and a `graph`, or `name`, `events`, `conditions` and `actions`",
);

const definitionFileOption = new Option(
  "--definition-file <path>",
  "Read the rule definition from a JSON file",
);

const EXAMPLE_DEFINITION = `Example, a rule whose actions run one after the other when every condition
matches:
  {
    "name": "Post in Slack when a build needs review",
    "events": ["build.completed"],
    "conditions": [{ "type": "build-conclusion", "value": "changes-detected" }],
    "actions": [{ "type": "sendSlackMessage", "payload": { "name": "builds" } }]
  }

A rule with Paths, a Delay, a Wait for review or a schedule takes a \`graph\`:
start from \`argos automation get <ruleId> --json\`, or see
https://argos-ci.com/docs/learn/automations/build-automations-with-ai-agents#rule-definition.
\`argos automation targets\` lists the ids actions take.`;

const EXAMPLE_ACTIONS = `Example:
  argos automation test --event build.completed \\
    --actions '[{ "type": "sendSlackMessage", "payload": { "name": "builds" } }]'`;

/**
 * Register an `automation <name> <ruleId>` command acting on one rule as the
 * user: `perform` gets the rule's project and id, and its result is printed
 * with `format`, or as JSON with `--json`.
 */
function defineRuleCommand<
  TResult,
  TOptions extends ProjectCommandOptions = ProjectCommandOptions,
>(
  automation: Command,
  opts: {
    name: string;
    description: string;
    /** Options, aliases and help beyond the project, token and `--json`. */
    configure?: (command: Command) => void;
    perform: (
      target: ProjectTarget & { ruleId: string },
      options: TOptions,
    ) => Promise<TResult>;
    format: (data: TResult) => string;
  },
) {
  const command = automation
    .command(opts.name)
    .description(opts.description)
    .argument("<ruleId>", RULE_ID_DESCRIPTION);
  opts.configure?.(command);
  command
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((ruleId: string, options: TOptions) =>
      runProjectAction({
        options,
        auth: "user",
        handler: (target) => opts.perform({ ...target, ruleId }, options),
        format: opts.format,
      }),
    );
}

export function automationCommand(program: Command) {
  const automation = program
    .command("automation")
    .description(
      "Manage a project's automation rules: what Argos does when a build completes or is reviewed, a snapshot test regresses, or a schedule comes. Requires administrator access to the project",
    );

  automation
    .command("list")
    .description("List a project's automation rules, most recent first")
    .addOption(
      new Option(
        "--active <value>",
        "Restrict to active rules (`true`) or to paused ones (`false`)",
      ).choices(ACTIVE_CHOICES),
    )
    .addOption(limitOption)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action(
      (
        options: ProjectCommandOptions &
          LimitOption & { active?: (typeof ACTIVE_CHOICES)[number] },
      ) =>
        runProjectAction({
          options,
          auth: "user",
          handler: ({ client, owner, project }) =>
            fetchPages(toLimit(options.limit), async (pagination) =>
              unwrap(
                await client.GET(
                  "/projects/{owner}/{project}/automation-rules",
                  {
                    params: {
                      path: { owner, project },
                      query: {
                        ...pagination,
                        ...(options.active ? { active: options.active } : {}),
                      },
                    },
                  },
                ),
              ),
            ),
          format: formatAutomationRules,
        }),
    );

  defineRuleCommand(automation, {
    name: "get",
    description:
      "Fetch an automation rule, with the `graph` to edit and send back to `argos automation update`",
    perform: async ({ client, owner, project, ruleId }) =>
      unwrap(
        await client.GET(
          "/projects/{owner}/{project}/automation-rules/{ruleId}",
          { params: { path: { owner, project, ruleId } } },
        ),
      ),
    format: formatAutomationRule,
  });

  automation
    .command("create")
    .description("Create an automation rule on a project. It starts active")
    .addHelpText("after", `\n${EXAMPLE_DEFINITION}\n`)
    .addOption(definitionOption)
    .addOption(definitionFileOption)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((options: ProjectCommandOptions & DefinitionOptions) =>
      runProjectAction({
        options,
        auth: "user",
        handler: async ({ client, owner, project }) => {
          const body = await resolveDefinition(options);
          return unwrap(
            await client.POST("/projects/{owner}/{project}/automation-rules", {
              params: { path: { owner, project } },
              body,
            }),
          );
        },
        format: formatAutomationRule,
      }),
    );

  defineRuleCommand(automation, {
    name: "update",
    description:
      "Replace an automation rule's definition with the one you send. Edit the `graph` from `argos automation get <ruleId> --json` and send it back with the rule's `name`. A rule that branches, waits, runs on a schedule or matches any of several conditions takes a `graph` only",
    configure: (command) =>
      command
        .addHelpText("after", `\n${EXAMPLE_DEFINITION}\n`)
        .addOption(definitionOption)
        .addOption(definitionFileOption),
    perform: async (
      { client, owner, project, ruleId },
      options: ProjectCommandOptions & DefinitionOptions,
    ) => {
      const body = await resolveDefinition(options);
      return unwrap(
        await client.PUT(
          "/projects/{owner}/{project}/automation-rules/{ruleId}",
          { params: { path: { owner, project, ruleId } }, body },
        ),
      );
    },
    format: formatAutomationRule,
  });

  defineRuleCommand(automation, {
    name: "pause",
    description:
      "Stop a rule from running, and cancel its runs waiting at a Delay or a Wait for review. It keeps its definition and run history: resume it with `argos automation resume`",
    configure: (command) => command.alias("deactivate"),
    perform: async ({ client, owner, project, ruleId }) =>
      unwrap(
        await client.POST(
          "/projects/{owner}/{project}/automation-rules/{ruleId}/deactivate",
          { params: { path: { owner, project, ruleId } } },
        ),
      ),
    format: formatAutomationRule,
  });

  defineRuleCommand(automation, {
    name: "resume",
    description:
      "Resume a paused rule. It runs again from the next event, or the next scheduled time. A project runs up to 100 active rules",
    perform: async ({ client, owner, project, ruleId }) =>
      unwrap(
        await client.POST(
          "/projects/{owner}/{project}/automation-rules/{ruleId}/activate",
          { params: { path: { owner, project, ruleId } } },
        ),
      ),
    format: formatAutomationRule,
  });

  defineRuleCommand(automation, {
    name: "delete",
    description:
      "Delete a rule, and cancel its runs waiting at a Delay or a Wait for review. To stop it for a while, use `argos automation pause`",
    perform: async ({ client, owner, project, ruleId }) => {
      unwrapEmpty(
        await client.DELETE(
          "/projects/{owner}/{project}/automation-rules/{ruleId}",
          { params: { path: { owner, project, ruleId } } },
        ),
      );
      return { deleted: true, ruleId };
    },
    format: ({ ruleId }) => `Deleted automation rule ${ruleId}.`,
  });

  defineRuleCommand(automation, {
    name: "runs",
    description:
      "List a rule's runs, most recent first: the event that ran it, the steps and paths it went through, where it waits, and what each action did",
    configure: (command) => command.addOption(limitOption),
    perform: (
      { client, owner, project, ruleId },
      options: ProjectCommandOptions & LimitOption,
    ) =>
      fetchPages(toLimit(options.limit), async (pagination) =>
        unwrap(
          await client.GET(
            "/projects/{owner}/{project}/automation-rules/{ruleId}/runs",
            { params: { path: { owner, project, ruleId }, query: pagination } },
          ),
        ),
      ),
    format: formatAutomationRuns,
  });

  automation
    .command("targets")
    .description(
      "List what actions can reach, with the ids their payloads take: the Slack workspace, Microsoft Teams and Discord channels, webhooks, project members and outside email addresses",
    )
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((options: ProjectCommandOptions) =>
      runProjectAction({
        options,
        auth: "user",
        handler: async ({ client, owner, project }) =>
          unwrap(
            await client.GET(
              "/projects/{owner}/{project}/automation-actions/targets",
              { params: { path: { owner, project } } },
            ),
          ),
        format: formatAutomationActionTargets,
      }),
    );

  automation
    .command("test")
    .description(
      "Send actions once, as a rule would on an event, to check what they post or email. Argos uses the project's latest event of the kind. Works for Slack, Microsoft Teams, Discord and email actions; a test email goes to you only",
    )
    .addHelpText("after", `\n${EXAMPLE_ACTIONS}\n`)
    .addOption(
      new Option("--event <event>", "Event to send the actions about")
        .choices(AUTOMATION_EVENTS)
        .makeOptionMandatory(),
    )
    .addOption(
      new Option(
        "--actions <json>",
        "Actions to send, as a JSON array of `{ type, payload }`",
      ),
    )
    .addOption(
      new Option(
        "--actions-file <path>",
        "Read the actions to send from a JSON file",
      ),
    )
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action(
      (
        options: ProjectCommandOptions &
          ActionsOptions & { event: AutomationEvent },
      ) =>
        runProjectAction({
          options,
          auth: "user",
          handler: async ({ client, owner, project }) => {
            const actions = await resolveActions(options);
            return unwrap(
              await client.POST(
                "/projects/{owner}/{project}/automation-actions/test",
                {
                  params: { path: { owner, project } },
                  body: { event: options.event, actions },
                },
              ),
            );
          },
          format: formatAutomationTest,
        }),
    );

  automation
    .command("resend-confirmation")
    .description(
      "Send the confirmation link again to an outside address that an email action names. Argos emails it only once it confirms, and sends an address one confirmation a day",
    )
    .argument("<email>", "Address to send it to")
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((email: string, options: ProjectCommandOptions) =>
      runProjectAction({
        options,
        auth: "user",
        handler: async ({ client, owner, project }) =>
          unwrap(
            await client.POST(
              "/projects/{owner}/{project}/automation-actions/email-confirmations",
              { params: { path: { owner, project } }, body: { email } },
            ),
          ),
        format: formatAutomationEmailAddress,
      }),
    );
}
