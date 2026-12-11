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
  formatDeletedAutomationRule,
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

const EXAMPLE_DEFINITION = `Example definition, a graph that posts in Slack when a build with changes
waits a day without a review:
  {
    "name": "Remind reviewers after a day",
    "graph": {
      "version": 1,
      "trigger": {
        "events": ["build.completed"],
        "when": {
          "match": "all",
          "conditions": [{ "type": "build-conclusion", "value": "changes-detected" }]
        }
      },
      "steps": [
        {
          "id": "wait",
          "type": "waitForReview",
          "timeoutMinutes": 1440,
          "approved": { "id": "approved", "steps": [] },
          "rejected": { "id": "rejected", "steps": [] },
          "timedOut": {
            "id": "timed-out",
            "steps": [
              {
                "id": "remind",
                "type": "action",
                "action": { "type": "sendSlackMessage", "payload": { "name": "builds" } }
              }
            ]
          }
        }
      ]
    }
  }

Short form, for actions that run one after the other when every condition
matches:
  {
    "name": "Post in Slack when a build needs review",
    "events": ["build.completed"],
    "conditions": [{ "type": "build-conclusion", "value": "changes-detected" }],
    "actions": [{ "type": "sendSlackMessage", "payload": { "name": "builds" } }]
  }

\`argos automation targets\` lists the ids actions take.`;

const EXAMPLE_ACTIONS = `Example:
  argos automation test --event build.completed \\
    --actions '[{ "type": "sendSlackMessage", "payload": { "name": "builds" } }]'`;

export function automationCommand(program: Command) {
  const automation = program
    .command("automation")
    .description(
      "Manage a project's automation rules: what Argos does when a build completes or is reviewed, a test regresses, or a schedule comes. Requires administrator access to the project",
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

  automation
    .command("get")
    .description(
      "Fetch an automation rule, with the `graph` to edit and send back to `argos automation update`",
    )
    .argument("<ruleId>", RULE_ID_DESCRIPTION)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((ruleId: string, options: ProjectCommandOptions) =>
      runProjectAction({
        options,
        auth: "user",
        handler: async ({ client, owner, project }) =>
          unwrap(
            await client.GET(
              "/projects/{owner}/{project}/automation-rules/{ruleId}",
              { params: { path: { owner, project, ruleId } } },
            ),
          ),
        format: formatAutomationRule,
      }),
    );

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

  automation
    .command("update")
    .description(
      "Replace an automation rule's definition with the one you send. Edit the `graph` from `argos automation get <ruleId> --json` and send it back with the rule's `name`. A rule that branches, waits, runs on a schedule or matches any of several conditions takes a `graph` only",
    )
    .argument("<ruleId>", RULE_ID_DESCRIPTION)
    .addHelpText("after", `\n${EXAMPLE_DEFINITION}\n`)
    .addOption(definitionOption)
    .addOption(definitionFileOption)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action(
      (ruleId: string, options: ProjectCommandOptions & DefinitionOptions) =>
        runProjectAction({
          options,
          auth: "user",
          handler: async ({ client, owner, project }) => {
            const body = await resolveDefinition(options);
            return unwrap(
              await client.PUT(
                "/projects/{owner}/{project}/automation-rules/{ruleId}",
                { params: { path: { owner, project, ruleId } }, body },
              ),
            );
          },
          format: formatAutomationRule,
        }),
    );

  automation
    .command("pause")
    .alias("deactivate")
    .description(
      "Stop a rule from running, and cancel its runs waiting at a Delay or a Wait for review. It keeps its definition and run history: resume it with `argos automation resume`",
    )
    .argument("<ruleId>", RULE_ID_DESCRIPTION)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((ruleId: string, options: ProjectCommandOptions) =>
      runProjectAction({
        options,
        auth: "user",
        handler: async ({ client, owner, project }) =>
          unwrap(
            await client.POST(
              "/projects/{owner}/{project}/automation-rules/{ruleId}/deactivate",
              { params: { path: { owner, project, ruleId } } },
            ),
          ),
        format: formatAutomationRule,
      }),
    );

  automation
    .command("resume")
    .description(
      "Resume a paused rule. It runs again from the next event, or the next scheduled time. A project runs up to 100 active rules",
    )
    .argument("<ruleId>", RULE_ID_DESCRIPTION)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((ruleId: string, options: ProjectCommandOptions) =>
      runProjectAction({
        options,
        auth: "user",
        handler: async ({ client, owner, project }) =>
          unwrap(
            await client.POST(
              "/projects/{owner}/{project}/automation-rules/{ruleId}/activate",
              { params: { path: { owner, project, ruleId } } },
            ),
          ),
        format: formatAutomationRule,
      }),
    );

  automation
    .command("delete")
    .description(
      "Delete a rule, and cancel its runs waiting at a Delay or a Wait for review. To stop it for a while, use `argos automation pause`",
    )
    .argument("<ruleId>", RULE_ID_DESCRIPTION)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((ruleId: string, options: ProjectCommandOptions) =>
      runProjectAction({
        options,
        auth: "user",
        handler: async ({ client, owner, project }) => {
          unwrapEmpty(
            await client.DELETE(
              "/projects/{owner}/{project}/automation-rules/{ruleId}",
              { params: { path: { owner, project, ruleId } } },
            ),
          );
          return { deleted: true, ruleId };
        },
        format: formatDeletedAutomationRule,
      }),
    );

  automation
    .command("runs")
    .description(
      "List a rule's runs, most recent first: the event that ran it, the steps and paths it went through, where it waits, and what each action did",
    )
    .argument("<ruleId>", RULE_ID_DESCRIPTION)
    .addOption(limitOption)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((ruleId: string, options: ProjectCommandOptions & LimitOption) =>
      runProjectAction({
        options,
        auth: "user",
        handler: ({ client, owner, project }) =>
          fetchPages(toLimit(options.limit), async (pagination) =>
            unwrap(
              await client.GET(
                "/projects/{owner}/{project}/automation-rules/{ruleId}/runs",
                {
                  params: {
                    path: { owner, project, ruleId },
                    query: pagination,
                  },
                },
              ),
            ),
          ),
        format: formatAutomationRuns,
      }),
    );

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
