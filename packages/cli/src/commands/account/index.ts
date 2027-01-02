import type { Command } from "commander";
import { registerAccountAuditLog } from "./audit-log";
import { registerAccountDomain } from "./domain";
import { registerAccountGet } from "./get";
import { registerAccountInvite } from "./invite";
import { registerAccountMember } from "./member";
import { registerAccountProjectToken } from "./project-token";
import { registerAccountTestMinutes } from "./test-minutes";
import { registerAccountUpdate } from "./update";

export function accountCommand(program: Command) {
  const account = program
    .command("account")
    .description(
      "Inspect an account's plan, usage and a team's audit log, and manage its project API keys and a team's members, invites, and email domains",
    );
  registerAccountGet(account);
  registerAccountTestMinutes(account);
  registerAccountUpdate(account);
  registerAccountMember(account);
  registerAccountInvite(account);
  registerAccountDomain(account);
  registerAccountProjectToken(account);
  registerAccountAuditLog(account);
}
