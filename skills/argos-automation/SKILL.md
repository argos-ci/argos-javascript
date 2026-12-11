---
name: argos-automation
description: >
  Build, test and change Argos automation rules, through the Argos MCP tools or
  the `argos automation` CLI: post in Slack, Microsoft Teams or Discord when a
  build completes, needs review or is reviewed, request reviewers, email a
  build summary or a weekly activity digest, remind reviewers when a build
  waits too long, alert when a fixed test regresses, call a webhook, or branch
  on the build's branch, size or reviewer. Use whenever someone asks Argos to
  notify, remind, email, ping or call something on its own, on an event or a
  schedule, or to pause, resume, delete or debug an automation (why it did or
  did not run). Covers the rule graph (trigger, conditions, Paths, Delay, Wait
  for review, Schedule), the ids each action needs, and how to test a rule
  before saving it.
license: MIT
metadata:
  author: argos-ci
  homepage: https://argos-ci.com
  source: https://github.com/argos-ci/argos-javascript
argument-hint: Needs project admin access through the Argos MCP server or a personal API key (`argos login` with Admin access, ARGOS_TOKEN or --token), and the project as owner/project.
---

# Argos automations

An automation rule makes Argos act on its own. A rule is a graph: a
**trigger** (Build Completed, Build Reviewed or Test Regressed, with
conditions, or a Schedule) and **steps** run in order: actions, **Paths** that
branch on conditions, a **Delay**, and **Wait for review**, which splits on
whether the build gets approved, rejected or neither in time.

The format of a rule, every condition and action payload, the limits and
worked examples are in
[references/graph.md](references/graph.md). Load it before you write a rule.

## Access

- Only **project admins** manage rules. Anyone else gets a 403: "You are not
  an administrator of this project."
- Use the Argos MCP server (OAuth) or a **personal API key**. Project API keys
  are refused.
- Reading (list, get, runs, targets) needs the `projects:read` scope. Every
  change, tests included, needs `projects:write`. With the CLI, `argos login`
  grants `projects:write` only when the user picks "Admin" access; an
  `Insufficient scope` error means running `argos login` again and choosing
  it.

## Tools

With MCP, a tool takes the path parameters and the body in one object:
`{ "owner": "acme", "project": "web", "name": "...", "graph": { ... } }`.
Every CLI command takes `--project owner/project` (or `ARGOS_PROJECT`) and
`--json`.

| To                           | MCP tool                            | CLI                                                           | Scope |
| ---------------------------- | ----------------------------------- | ------------------------------------------------------------- | ----- |
| List your accounts           | `getMe`                             | `argos whoami --json`                                         | read  |
| List an account's projects   | `listProjects` (`accountSlug`)      | none: ask for the project                                     | read  |
| List rules                   | `listAutomationRules`               | `argos automation list [--active true\|false]`                | read  |
| Read a rule                  | `getAutomationRule`                 | `argos automation get <ruleId>`                               | read  |
| Find action ids              | `getAutomationActionTargets`        | `argos automation targets`                                    | read  |
| Send actions as a test       | `testAutomationActions`             | `argos automation test --event <event> --actions-file <path>` | write |
| Create a rule                | `createAutomationRule`              | `argos automation create --definition-file <path>`            | write |
| Replace a rule               | `updateAutomationRule`              | `argos automation update <ruleId> --definition-file <path>`   | write |
| Check how it ran             | `listAutomationRuleRuns`            | `argos automation runs <ruleId> [--limit <n>]`                | read  |
| Pause a rule                 | `deactivateAutomationRule`          | `argos automation pause <ruleId>`                             | write |
| Resume a rule                | `activateAutomationRule`            | `argos automation resume <ruleId>`                            | write |
| Delete a rule                | `deleteAutomationRule`              | `argos automation delete <ruleId>`                            | write |
| Resend an email confirmation | `resendAutomationEmailConfirmation` | `argos automation resend-confirmation <email>`                | write |

`--definition <json>` and `--actions <json>` take the JSON inline instead of a
file. If `argos automation --help` lacks `targets`, `test` or `runs`, update
the CLI (`npm i -g @argos-ci/cli@latest`) or use the MCP tools.

## Build a rule

1. **Find the project.** `getMe` lists the accounts you can reach; an
   account's `slug` is the `owner`. `listProjects` with that slug lists its
   projects; a project's `name` is the `project`. An Argos URL
   `https://app.argos-ci.com/<owner>/<project>` already holds both.

2. **Check what exists.** `listAutomationRules` shows the project's rules. When
   one already does what the user asks, change it rather than add a second
   rule that posts the same message twice.

3. **Ask for what only the user knows.** The channel, the people to ask or
   email, the time and time zone of a schedule. Don't guess a channel name or
   pick reviewers on your own. For a schedule with no time given, the Argos
   editor starts from Monday at 09:00 in the user's time zone.

4. **Look up the ids.** `getAutomationActionTargets` returns what actions can
   reach, with the ids their payloads take:
   - `slack`: the connected workspace, or null. Slack actions name a channel
     (`name`), so nothing to look up, but null means Slack isn't connected to
     the team: tell the user to connect it in team settings.
   - `msTeamsChannels`, `discordChannels`, `webhooks`: `id` for `webhookId`.
     `webhooks` is null unless you administer the team.
   - `members`: `id` for `userIds`.
   - `emailAddresses`: the outside addresses rules already email, with
     `pending`, `confirmed` or `unsubscribed`.

   A target missing from the list (a Teams channel, a webhook) is added in
   Argos team settings first, or for a webhook with `argos webhook create`.
   Say so instead of inventing an id.

5. **Write the graph** from [references/graph.md](references/graph.md). Use
   the short form (`events`, `conditions`, `actions`) only for actions that
   run one after the other when every condition matches; anything else is a
   `graph`. Give steps readable ids: runs report them.

6. **Test the actions** that post or email, before saving:

   ```json
   {
     "owner": "acme",
     "project": "web",
     "event": "build.completed",
     "actions": [
       { "type": "sendSlackMessage", "payload": { "name": "builds" } }
     ]
   }
   ```

   ```bash
   argos automation test --project acme/web --event build.completed \
     --actions '[{ "type": "sendSlackMessage", "payload": { "name": "builds" } }]'
   ```

   A test sends for real, about the project's latest event of the kind (its
   latest build, latest reviewed build, latest regression, or the last 7 days
   for `schedule`) and returns the `buildNumber` it used. Tell the user where
   it will post first: a message can't be recalled. Only
   `sendSlackMessage`, `sendMsTeamsMessage`, `sendDiscordMessage` and
   `sendEmail` can be tested, up to 10 actions at once, and a test email goes
   to you only. A 409 means the project has no such event yet: skip the test
   and say so. A 400 names a wrong target, such as a Slack channel not found.

7. **Save it.** `createAutomationRule` with `{ name, graph }`, or `argos
automation create --definition-file rule.json`. The rule starts active and
   comes back with its `id`. To change a rule, read it with
   `getAutomationRule`, edit its `graph`, and send `{ name, graph }` to
   `updateAutomationRule`: an update replaces the whole definition. A team
   project lists its rules in Argos under Automations
   (`https://app.argos-ci.com/<owner>/<project>/automations`).

8. **Check it ran.** After the next matching event, `listAutomationRuleRuns`
   (`argos automation runs <ruleId>`) lists runs, most recent first:
   - `status`: `running`, `waiting` (at a Delay or Wait for review, until
     `waitUntil` at the latest), `success`, `failed` (an action failed),
     `cancelled` (see `cancelReason`) or `skipped` (a schedule with no
     activity to send).
   - `visitedNodeIds`: the steps and paths it went through, by id.
   - `actionRuns`: each action's `status` and, when it failed, a
     `failureReason` such as an archived channel.
   - `cancelReason`: `replaced` (a newer build of the pull request replaced
     the build), `ruleDeactivated`, `stepRemoved` (an edit removed the step it
     waited at), `sourceGone` (the build, review or regression went away).

   No run at all means the rule is paused or its trigger didn't match: check
   `active`, then the events and conditions against the build
   (`argos build get <buildNumber> --project owner/project --json`).

## Pause, resume, delete

- **Pause** (`deactivateAutomationRule`, `argos automation pause`) stops the
  rule and cancels its runs waiting at a Delay or a Wait for review. It keeps
  its definition and run history. `listAutomationRules` with `active: false`
  (`--active false`) lists paused rules.
- **Resume** (`activateAutomationRule`, `argos automation resume`) runs it
  again from the next event or scheduled time. A project runs up to 100
  active rules; past that, creating or resuming one is a 400.
- **Delete** (`deleteAutomationRule`, `argos automation delete`) removes it and
  cancels its waiting runs. Prefer pause when the user may want it back, and
  confirm with the user before deleting.

## Email outside the team

`sendEmail` reaches project members by `userIds` and up to 10 other addresses
by `emails`. Saving a rule with a new address emails that address a
confirmation link, and Argos emails it only once it confirms. Until then its
status in `targets.emailAddresses` is `pending`; an address that unsubscribed
is never emailed again.

- If someone missed the link, `resendAutomationEmailConfirmation` with
  `{ email }` (`argos automation resend-confirmation <email>`) sends it again
  while the address is `pending`. Argos sends an address one confirmation a
  day: resending within a day of the last one is a 400.
- A project can add 20 new addresses a day.
- Tell the user the address gets nothing until it confirms.

## Errors

| Error                                               | What to do                                                                  |
| --------------------------------------------------- | --------------------------------------------------------------------------- |
| 400 with a `field`, such as `graph.steps.0.action`  | Fix that field; the message says what is wrong. One problem at a time.      |
| 400 "Slack isn't connected to this team"            | Ask the user to connect Slack in team settings.                             |
| 400 "Slack channel ... not found"                   | Check the name, or invite the Argos app to the private channel.             |
| 400 "A project runs up to 100 automations"          | Pause or delete a rule first.                                               |
| 403 "You are not an administrator of this project." | A project admin has to do it.                                               |
| 403 "Insufficient scope"                            | `argos login` again with "Admin" access, or a personal API key.             |
| 409 on update                                       | The rule isn't linear: send a `graph`, not `events`/`conditions`/`actions`. |
| 409 on test                                         | No event of that kind yet: save without testing.                            |
