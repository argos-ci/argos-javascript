import type { Command } from "commander";
import { registerExplanationCreate } from "./create";
import { registerExplanationDelete } from "./delete";
import { registerExplanationList } from "./list";
import { registerExplanationUpdate } from "./update";

export function explanationCommand(program: Command) {
  const explanation = program
    .command("explanation")
    .description(
      "Explain why the changes of a build happened, for the person who reviews them",
    );
  registerExplanationList(explanation);
  registerExplanationCreate(explanation);
  registerExplanationUpdate(explanation);
  registerExplanationDelete(explanation);
}
