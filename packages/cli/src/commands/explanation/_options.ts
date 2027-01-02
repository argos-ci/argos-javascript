import { Option, type Command } from "commander";

import type { Explanation } from "../../lib/format";

const VERDICTS = [
  "expected",
  "unexpected",
  "unsure",
] as const satisfies readonly Explanation["verdict"][];

export type ExplanationOptions = {
  verdict: Explanation["verdict"];
  reason: string;
  diff: string[];
};

/** What an explanation says. `update` takes each on its own, `create` all. */
export function addExplanationOptions(
  command: Command,
  { mandatory }: { mandatory: boolean },
): Command {
  const options = [
    new Option(
      "--verdict <verdict>",
      "expected: the code change intends these changes. unexpected: they look like a regression. unsure: the cause is unclear, a person should look",
    ).choices(VERDICTS),
    new Option(
      "--reason <text>",
      "Why the snapshots changed, in one or two sentences of plain text",
    ),
    new Option(
      "--diff <screenshotDiffId...>",
      "Diffs it covers, by their id in `argos build summary` or `argos build snapshots`",
    ),
  ];
  for (const option of options) {
    command.addOption(option.makeOptionMandatory(mandatory));
  }
  return command;
}
