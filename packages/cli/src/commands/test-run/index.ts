import type { Command } from "commander";
import { registerTestRunList } from "./list";

export function testRunCommand(program: Command) {
  const testRun = program
    .command("test-run")
    .description(
      "Inspect the CI runs of a project's Playwright and Vitest suites: how long each took and what balancing its shards saved",
    );
  registerTestRunList(testRun);
}
