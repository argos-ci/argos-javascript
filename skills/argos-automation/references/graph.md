# Automation rule format

Load this file when you write or edit a rule. Every field below is what the
API validates; anything else is refused with a 400 naming the first problem
and its `field`, such as `graph.steps.0.timedOut.steps.0.action`.

- [Rule body](#rule-body)
- [Graph](#graph)
- [Trigger](#trigger): events, `when`, schedule
- [Conditions](#conditions)
- [Steps](#steps): action, Paths, Delay, Wait for review
- [Actions](#actions)
- [What runs on which event](#what-runs-on-which-event)
- [Limits](#limits)
- [Examples](#examples)

## Rule body

`createAutomationRule` and `updateAutomationRule` take the same body. With the
MCP tools, `owner`, `project` (and `ruleId` for an update) sit next to these
fields in one object.

| Field                             | Value                                                            |
| --------------------------------- | ---------------------------------------------------------------- |
| `name`                            | 3 to 100 characters. Name the rule for what it does.             |
| `graph`                           | The rule, described below.                                       |
| `events`, `conditions`, `actions` | The short form, instead of `graph`. Sending both forms is a 400. |

The short form is a rule whose actions run one after the other when every
condition matches: `events` (at least one), `conditions` (optional, all must
match) and `actions` (at least one). Argos stores it as a graph with
`match: "all"` and action steps `action-1`, `action-2`, and so on. A rule that
branches, waits, runs on a schedule or matches any of several conditions is
not `linear`: update it with a `graph` only, or the API answers 409.

An update replaces the whole definition. Start from the rule's current
`graph`:

```bash
argos automation get <ruleId> --project acme/web --json | jq '{name, graph}' > rule.json
# edit rule.json, then:
argos automation update <ruleId> --project acme/web --definition-file rule.json
```

Runs waiting at a Delay or a Wait for review go on with the new graph, and are
cancelled (`stepRemoved`) when it no longer has their step.

## Graph

```json
{
  "version": 1,
  "trigger": {
    "events": ["build.completed"],
    "when": { "match": "all", "conditions": [] }
  },
  "steps": []
}
```

`version` is always `1`. When an event of `trigger.events` matches
`trigger.when`, the `steps` run in order. A graph needs at least one action
step somewhere.

## Trigger

### Events

| Event             | Name in Argos   | Runs the rule when                                                                        |
| ----------------- | --------------- | ----------------------------------------------------------------------------------------- |
| `build.completed` | Build Completed | A build finished comparing its screenshots.                                               |
| `build.reviewed`  | Build Reviewed  | Someone submitted a review of a build.                                                    |
| `test.regressed`  | Test Regressed  | A test marked as resolved changed again. Its build is the reference build that caught it. |
| `schedule`        | Schedule        | The time `trigger.schedule` sets.                                                         |

A trigger can listen to several build events; every condition and step must
then fit each of them ([table](#what-runs-on-which-event)). `schedule` is
always alone.

### `when`

```json
{ "match": "all", "conditions": [ ... ] }
```

`match: "all"` needs every condition, `match: "any"` one of them. No
conditions matches every event, with either `match`. Up to 20 conditions.

### Schedule

A Schedule trigger runs at a time instead of on an event:

```json
{
  "events": ["schedule"],
  "when": { "match": "all", "conditions": [] },
  "schedule": {
    "frequency": "weekly",
    "day": "monday",
    "time": "09:00",
    "timeZone": "Europe/Paris"
  }
}
```

| Field       | Value                                                                                         |
| ----------- | --------------------------------------------------------------------------------------------- |
| `frequency` | `daily`, `weekdays` (Monday to Friday) or `weekly`.                                           |
| `day`       | `monday` to `sunday`. Required with every frequency, used by `weekly` only.                   |
| `time`      | `HH:MM`, 24-hour, on the hour or half hour: `09:00`, `17:30`.                                 |
| `timeZone`  | An IANA name such as `Europe/Paris`, `America/New_York` or `UTC`. Offsets like `+02:00` fail. |

Only a Schedule trigger takes `schedule`, and it takes no conditions. Its steps
send a summary of the project's activity since the previous run: builds,
approved and rejected builds, and regressed tests. When nothing happened, it
sends nothing and the run is `skipped`.

## Conditions

| `type`                   | Value                                                                          | Events                        |
| ------------------------ | ------------------------------------------------------------------------------ | ----------------------------- |
| `build-conclusion`       | `changes-detected` or `no-changes`                                             | Build events                  |
| `build-branch`           | The build's branch, matched exactly. Wrap in `glob` for a pattern.             | Build events                  |
| `build-name`             | The build name (`default` unless CI sets one), matched exactly.                | Build events                  |
| `build-type`             | `check`, `reference`, `orphan` or `skipped`                                    | Build events                  |
| `build-mode`             | `ci` or `monitoring`                                                           | Build events                  |
| `build-merge-queue`      | `true` or `false`: whether the build ran in a merge queue                      | Build events                  |
| `build-screenshot-count` | `status`, `operator` and `value`, below                                        | Build events                  |
| `review-state`           | `approved`, `rejected` or `commented`                                          | Build Reviewed, as only event |
| `review-by`              | `person`, `agent` (a coding agent for the reviewer) or `argos` (auto-approval) | Build Reviewed, as only event |
| `test-name`              | A glob the test's name matches, such as `checkout/*`                           | Test Regressed, as only event |

"Build events" are `build.completed`, `build.reviewed` and `test.regressed`.
A Schedule trigger takes no condition.

Build types: `check` is compared against a baseline, `reference` is
auto-approved (built on an auto-approved branch), `orphan` found no baseline,
`skipped` compared nothing.

```json
{ "type": "build-conclusion", "value": "changes-detected" }
{ "type": "build-merge-queue", "value": false }
{ "type": "build-screenshot-count", "status": "changed", "operator": "gt", "value": 10 }
```

`build-screenshot-count` counts screenshots by `status`: `changed`, `added`,
`removed`, `failure`, `ignored`, or the changed ones split into `flaky` and
`not-flaky` (a change is flaky when Argos saw it more than once over the last
7 days, or its test's flakiness over them is 0.35 or more). `operator` is `gt`
(more than `value`) or `lt` (fewer than `value`). `value` is a whole number, 0
or more.

Text values (`build-branch`, `build-name`, `test-name`) are 1 to 255
characters. Choice values are required.

Two wrappers change how a condition compares:

```json
{ "glob": { "type": "build-branch", "value": "release/*" } }
{ "not": { "type": "build-type", "value": "orphan" } }
{ "not": { "glob": { "type": "build-branch", "value": "renovate/**" } } }
```

- `glob` matches the branch against a pattern (`*`, `**`, `{a,b}`). It wraps
  `build-branch` only.
- `not` negates every condition except `build-screenshot-count` and
  `build-merge-queue`, which have operators of their own. It can wrap a
  `glob`.

## Steps

Every step and every path has an `id`: 1 to 64 letters, digits, `-` or `_`,
unique in the whole graph. Runs report these ids (`visitedNodeIds`,
`waitStepId`, an action run's `stepId`), so make them readable:
`notify-slack`, `wait-review`.

### Action

```json
{
  "id": "notify-slack",
  "type": "action",
  "action": { "type": "sendSlackMessage", "payload": { "name": "builds" } }
}
```

`action` is one of the [actions](#actions). The steps after it run next.

### Paths

```json
{
  "id": "by-size",
  "type": "branch",
  "paths": [
    {
      "id": "large",
      "name": "Large change",
      "when": {
        "match": "all",
        "conditions": [
          {
            "type": "build-screenshot-count",
            "status": "changed",
            "operator": "gt",
            "value": 20
          }
        ]
      },
      "steps": []
    }
  ],
  "otherwise": { "id": "small", "steps": [] }
}
```

The steps of the first path whose `when` matches run, or else those of
`otherwise`. 1 to 10 paths, each with a `name` (1 to 100 characters) and at
least one condition. Conditions test the event that ran the rule, even after a
Delay. Paths never merge back: nothing follows a Paths step in its list, so put
the steps after it in its paths.

### Delay

```json
{ "id": "wait-hour", "type": "delay", "minutes": 60 }
```

Holds the run for `minutes` (1 to 43200, 30 days), then runs the steps after
it. The run is `waiting` meanwhile.

### Wait for review

```json
{
  "id": "wait-review",
  "type": "waitForReview",
  "timeoutMinutes": 1440,
  "approved": { "id": "approved", "steps": [] },
  "rejected": { "id": "rejected", "steps": [] },
  "timedOut": { "id": "timed-out", "steps": [] }
}
```

Holds the run until the build is approved or rejected, then runs the steps of
`approved` or `rejected`; after `timeoutMinutes` (1 to 43200) without either,
those of `timedOut`. A build already approved or rejected when the run gets
there takes that path right away. Each path may be empty. It needs
`build.completed` as the trigger's only event, and nothing follows it in its
list. When a newer build of the same pull request replaces the build, the run
is cancelled with `replaced`.

## Actions

Take every id from `getAutomationActionTargets` (`argos automation targets`).
Never guess one.

| `type`               | `payload`                                                         | Ids from                    |
| -------------------- | ----------------------------------------------------------------- | --------------------------- |
| `sendSlackMessage`   | `{ "name": "builds" }`, optional `slackId`                        | `slack`                     |
| `sendMsTeamsMessage` | `{ "webhookId": "12" }`                                           | `msTeamsChannels`           |
| `sendDiscordMessage` | `{ "webhookId": "5" }`                                            | `discordChannels`           |
| `callWebhook`        | `{ "webhookId": "9" }`                                            | `webhooks`                  |
| `requestReview`      | `{ "userIds": ["7"] }`                                            | `members`                   |
| `sendEmail`          | `{ "userIds": ["7"], "emails": ["cto@example.com"], "note": "" }` | `members`, `emailAddresses` |

- `sendSlackMessage` posts to a channel of the account's Slack workspace.
  `name` is the channel's name, with or without `#` (1 to 256 characters,
  required). `slackId` is its Slack id, such as `C0123456789`, used instead of
  `name` when set. `slack` is null until the team connects Slack; when
  `slack.upToDate` is false, the team has to connect Slack again. A private channel
  needs the Argos app invited first.
- `sendMsTeamsMessage` and `sendDiscordMessage` post to a channel the account
  registered, by its `id`.
- `callWebhook` sends the event that ran the rule to one of the account's
  webhooks covering the project: `build.completed`, `build.reviewed`,
  `test.regressed`, or `activity.summarized` on a schedule. `webhooks` is null
  when you are not an administrator of the account.
- `requestReview` asks 1 to 20 members to review the build.
- `sendEmail` emails a summary of the build, or of the project's activity on a
  schedule, to up to 50 members (`userIds`, may be empty) and 10 outside
  addresses (`emails`, optional), at least one recipient in all. `note` is
  optional plain text above the summary, up to 1000 characters. An outside
  address gets mail only once it confirms (see the skill).

## What runs on which event

| Step or condition                    | Build Completed | Build Reviewed | Test Regressed | Schedule |
| ------------------------------------ | --------------- | -------------- | -------------- | -------- |
| Slack, Teams, Discord, `callWebhook` | yes             | yes            | yes            | yes      |
| `sendEmail`                          | yes             | yes            | no             | yes      |
| `requestReview`                      | yes             | yes            | no             | no       |
| Delay                                | yes             | yes            | yes            | yes      |
| Paths                                | yes             | yes            | yes            | no       |
| Wait for review                      | only event      | no             | no             | no       |
| Build conditions                     | yes             | yes            | yes            | no       |
| `review-state`, `review-by`          | no              | only event     | no             | no       |
| `test-name`                          | no              | no             | only event     | no       |

Paths need a condition, and a Schedule takes none, so a scheduled rule is
actions and Delays.

## Limits

| What                                | Limit                       |
| ----------------------------------- | --------------------------- |
| Steps in a graph, all paths counted | 50                          |
| Paths nested in paths               | 5 levels                    |
| Paths in one Paths step             | 10                          |
| Conditions in a group               | 20                          |
| Condition text value                | 255 characters              |
| Rule name                           | 3 to 100 characters         |
| Path name                           | 100 characters              |
| Delay, Wait for review timeout      | 1 minute to 30 days (43200) |
| Schedule time                       | On the hour or half hour    |
| Active rules in a project           | 100                         |
| `requestReview` reviewers           | 20                          |
| `sendEmail` members                 | 50                          |
| `sendEmail` outside addresses       | 10                          |
| `sendEmail` note                    | 1000 characters             |
| Actions in one test                 | 10                          |
| New outside addresses per project   | 20 a day                    |

## Examples

The first four are the recipes the Argos editor starts from. Replace the
channel names and ids with the ones `targets` lists.

### Post in Slack when a build needs review

A build completes with changes detected. Short form:

```json
{
  "name": "Post in Slack when a build needs review",
  "events": ["build.completed"],
  "conditions": [{ "type": "build-conclusion", "value": "changes-detected" }],
  "actions": [{ "type": "sendSlackMessage", "payload": { "name": "builds" } }]
}
```

The same rule as a graph:

```json
{
  "name": "Post in Slack when a build needs review",
  "graph": {
    "version": 1,
    "trigger": {
      "events": ["build.completed"],
      "when": {
        "match": "all",
        "conditions": [
          { "type": "build-conclusion", "value": "changes-detected" }
        ]
      }
    },
    "steps": [
      {
        "id": "notify-slack",
        "type": "action",
        "action": {
          "type": "sendSlackMessage",
          "payload": { "name": "builds" }
        }
      }
    ]
  }
}
```

### Remind reviewers after a day

A build with changes waits a day without a review:

```json
{
  "name": "Remind reviewers after a day",
  "graph": {
    "version": 1,
    "trigger": {
      "events": ["build.completed"],
      "when": {
        "match": "all",
        "conditions": [
          { "type": "build-conclusion", "value": "changes-detected" }
        ]
      }
    },
    "steps": [
      {
        "id": "wait-review",
        "type": "waitForReview",
        "timeoutMinutes": 1440,
        "approved": { "id": "approved", "steps": [] },
        "rejected": { "id": "rejected", "steps": [] },
        "timedOut": {
          "id": "timed-out",
          "steps": [
            {
              "id": "remind-slack",
              "type": "action",
              "action": {
                "type": "sendSlackMessage",
                "payload": { "name": "builds" }
              }
            }
          ]
        }
      }
    ]
  }
}
```

### Weekly activity summary by email

Every Monday at 9:00 in the user's time zone, with the week's activity:

```json
{
  "name": "Weekly activity summary by email",
  "graph": {
    "version": 1,
    "trigger": {
      "events": ["schedule"],
      "when": { "match": "all", "conditions": [] },
      "schedule": {
        "frequency": "weekly",
        "day": "monday",
        "time": "09:00",
        "timeZone": "Europe/Paris"
      }
    },
    "steps": [
      {
        "id": "email-summary",
        "type": "action",
        "action": {
          "type": "sendEmail",
          "payload": { "userIds": ["7", "8"], "emails": [], "note": "" }
        }
      }
    ]
  }
}
```

### Alert when a test regresses

A test marked as resolved changes again:

```json
{
  "name": "Alert when a test regresses",
  "events": ["test.regressed"],
  "actions": [
    { "type": "sendSlackMessage", "payload": { "name": "flaky-tests" } }
  ]
}
```

Add `{ "type": "test-name", "value": "checkout/*" }` to `conditions` to watch
some tests only.

### Ask for reviews by the size of the change

Large changes on a pull request go to two reviewers, the rest to Slack:

```json
{
  "name": "Route builds by size",
  "graph": {
    "version": 1,
    "trigger": {
      "events": ["build.completed"],
      "when": {
        "match": "all",
        "conditions": [
          { "type": "build-conclusion", "value": "changes-detected" },
          { "type": "build-type", "value": "check" }
        ]
      }
    },
    "steps": [
      {
        "id": "by-size",
        "type": "branch",
        "paths": [
          {
            "id": "large",
            "name": "More than 20 changes",
            "when": {
              "match": "all",
              "conditions": [
                {
                  "type": "build-screenshot-count",
                  "status": "changed",
                  "operator": "gt",
                  "value": 20
                }
              ]
            },
            "steps": [
              {
                "id": "ask-reviewers",
                "type": "action",
                "action": {
                  "type": "requestReview",
                  "payload": { "userIds": ["7", "8"] }
                }
              }
            ]
          }
        ],
        "otherwise": {
          "id": "small",
          "steps": [
            {
              "id": "post-small",
              "type": "action",
              "action": {
                "type": "sendSlackMessage",
                "payload": { "name": "builds" }
              }
            }
          ]
        }
      }
    ]
  }
}
```

### Email the team when a person rejects a build

```json
{
  "name": "Email on rejection",
  "events": ["build.reviewed"],
  "conditions": [
    { "type": "review-state", "value": "rejected" },
    { "type": "review-by", "value": "person" }
  ],
  "actions": [
    {
      "type": "sendEmail",
      "payload": { "userIds": ["7"], "note": "A reviewer rejected this build." }
    }
  ]
}
```

### Call a webhook for release branches, an hour later

`match: "any"` and a Delay make this a graph:

```json
{
  "name": "Release builds to the deploy hook",
  "graph": {
    "version": 1,
    "trigger": {
      "events": ["build.completed"],
      "when": {
        "match": "any",
        "conditions": [
          { "glob": { "type": "build-branch", "value": "release/*" } },
          { "type": "build-branch", "value": "main" }
        ]
      }
    },
    "steps": [
      { "id": "wait-hour", "type": "delay", "minutes": 60 },
      {
        "id": "call-deploy-hook",
        "type": "action",
        "action": { "type": "callWebhook", "payload": { "webhookId": "9" } }
      }
    ]
  }
}
```
