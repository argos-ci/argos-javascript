import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { program } from "commander";
import { uploadCommand } from "./commands/upload";
import { finalizeCommand } from "./commands/finalize";
import { skipCommand } from "./commands/skip";
import { buildCommand } from "./commands/build";
import { baselineCommand } from "./commands/baseline";
import { diffCommand } from "./commands/diff";
import { reviewCommand } from "./commands/review";
import { commentCommand } from "./commands/comment";
import { explanationCommand } from "./commands/explanation";
import { loginCommand } from "./commands/login";
import { logoutCommand } from "./commands/logout";
import { deployCommand } from "./commands/deploy";
import { whoamiCommand } from "./commands/whoami";
import { createProjectCommand } from "./commands/create-project";
import { analyticsCommand } from "./commands/analytics";
import { changeCommand } from "./commands/change";
import { mediaCommand } from "./commands/media";
import { testCommand } from "./commands/test";
import { testInsightsCommand } from "./commands/test-insights";
import { testRunCommand } from "./commands/test-run";
import { testCaseCommand } from "./commands/test-case";
import { accountCommand } from "./commands/account";
import { projectCommand } from "./commands/project";
import { automationCommand } from "./commands/automation";
import { docsCommand } from "./commands/docs";
import { webhookCommand } from "./commands/webhook";
import { initUserAgent } from "./lib/user-agent";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

const rawPkg = await readFile(resolve(__dirname, "..", "package.json"), "utf8");
const pkg = JSON.parse(rawPkg);

// Detect the coding agent driving the CLI, if any, before any command runs, so
// every API request identifies it.
await initUserAgent(pkg.version);

program
  .name(pkg.name)
  .description(
    "Interact with and upload screenshots to Argos via command line.",
  )
  .version(pkg.version);

uploadCommand(program);
skipCommand(program);
finalizeCommand(program);
buildCommand(program);
baselineCommand(program);
diffCommand(program);
reviewCommand(program);
commentCommand(program);
explanationCommand(program);
loginCommand(program);
logoutCommand(program);
deployCommand(program);
whoamiCommand(program);
createProjectCommand(program);
analyticsCommand(program);
changeCommand(program);
mediaCommand(program);
testCommand(program);
testInsightsCommand(program);
testRunCommand(program);
testCaseCommand(program);
accountCommand(program);
projectCommand(program);
automationCommand(program);
webhookCommand(program);
docsCommand(program);

if (!process.argv.slice(2).length) {
  program.outputHelp();
} else {
  program.parse(process.argv);
}
