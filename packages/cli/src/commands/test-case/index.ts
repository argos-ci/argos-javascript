import type { Command } from "commander";
import { registerTestCaseGet } from "./get";
import { registerTestCaseList } from "./list";
import { registerTestCaseRuns } from "./runs";
import { registerTestCaseVariants } from "./variants";

export function testCaseCommand(program: Command) {
  const testCase = program
    .command("test-case")
    .description(
      "Find a project's slowest, flaky and failing Playwright and Vitest tests, and a test's history. These are the tests your CI runs, not snapshot tests (see `argos test`)",
    );
  registerTestCaseList(testCase);
  registerTestCaseGet(testCase);
  registerTestCaseRuns(testCase);
  registerTestCaseVariants(testCase);
}
