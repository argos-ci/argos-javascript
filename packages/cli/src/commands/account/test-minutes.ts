import type { Command } from "commander";

import { unwrap } from "../../lib/api";
import { formatAccountTestMinutes } from "../../lib/format";
import { accountSlugOption, jsonOption, tokenOption } from "../../options";
import { runAccountAction, type AccountCommandOptions } from "./_run";

export function registerAccountTestMinutes(account: Command) {
  account
    .command("test-minutes")
    .description(
      "Show the test minutes of the current period by suite, and why some are free",
    )
    .addOption(accountSlugOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action((options: AccountCommandOptions) =>
      runAccountAction({
        options,
        handler: async ({ client, accountSlug }) =>
          unwrap(
            await client.GET("/accounts/{accountSlug}/test-minutes", {
              params: { path: { accountSlug } },
            }),
          ),
        format: formatAccountTestMinutes,
      }),
    );
}
