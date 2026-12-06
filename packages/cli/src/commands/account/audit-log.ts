import type { Command } from "commander";

import { unwrap } from "../../lib/api";
import { formatAuditLog } from "../../lib/format";
import { fetchPages } from "../../lib/pagination";
import { parseDateTimeOrFail } from "../../lib/time-zone";
import {
  accountSlugOption,
  jsonOption,
  limitOption,
  toLimit,
  tokenOption,
  type LimitOption,
} from "../../options";
import { runAccountAction, type AccountCommandOptions } from "./_run";

type AuditLogOptions = AccountCommandOptions &
  LimitOption & {
    actions?: string | undefined;
    user?: string | undefined;
    from?: string | undefined;
    to?: string | undefined;
  };

export function registerAccountAuditLog(account: Command) {
  account
    .command("audit-log")
    .description(
      "List what was done in a team, most recent first, to find who did something. Team owners only",
    )
    .option(
      "--actions <actions>",
      "Restrict to the given actions, comma-separated (e.g. member.removed,member.level_changed)",
    )
    .option(
      "--user <userId>",
      "Restrict to the actions of a user, by the user ID from `argos account member list`",
    )
    .option(
      "--from <datetime>",
      "Only the actions on or after this date (2026-11-02) or ISO 8601 datetime. A date or a time without an offset is read in UTC",
    )
    .option(
      "--to <datetime>",
      "Only the actions before this date or ISO 8601 datetime. A date includes the whole day",
    )
    .addOption(limitOption)
    .addOption(accountSlugOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((options: AuditLogOptions) =>
      runAccountAction({
        options,
        handler: ({ client, accountSlug }) => {
          const from = options.from
            ? parseDateTimeOrFail(options.from, "from", { timeZone: "UTC" })
            : undefined;
          const to = options.to
            ? parseDateTimeOrFail(options.to, "to", {
                timeZone: "UTC",
                endOfDay: true,
              })
            : undefined;
          return fetchPages(toLimit(options.limit), async (pagination) =>
            unwrap(
              await client.GET("/accounts/{accountSlug}/audit-log", {
                params: {
                  path: { accountSlug },
                  query: {
                    ...pagination,
                    ...(options.actions ? { actions: options.actions } : {}),
                    ...(options.user ? { userId: options.user } : {}),
                    ...(from ? { from } : {}),
                    ...(to ? { to } : {}),
                  },
                },
              }),
            ),
          );
        },
        format: formatAuditLog,
      }),
    );
}
