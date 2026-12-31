import { copyFileSync, mkdirSync, mkdtempSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";

import { run } from "./utils";

const fixtures = join(import.meta.dirname, "../../../__fixtures__/screenshots");

// Nothing here reaches Argos: this checks that the native engine installs and
// loads on every platform of the CI matrix.
test("argos diff compares screenshots without a token", () => {
  const root = mkdtempSync(join(tmpdir(), "argos-cli-e2e-diff-"));
  const baseline = join(root, "baseline");
  const screenshots = join(root, "screenshots");
  mkdirSync(baseline);
  mkdirSync(screenshots);
  copyFileSync(join(fixtures, "penelope.png"), join(baseline, "same.png"));
  copyFileSync(join(fixtures, "penelope.png"), join(screenshots, "same.png"));
  copyFileSync(join(fixtures, "penelope.png"), join(baseline, "changed.png"));
  copyFileSync(
    join(fixtures, "nested/alicia.jpg"),
    join(screenshots, "changed.png"),
  );

  const { stdout } = run(
    ["diff", baseline, screenshots, "--output", join(root, "masks"), "--json"],
    { ...process.env, ARGOS_TOKEN: "", ARGOS_DIFF: "strict" },
  );

  const { diff, results } = JSON.parse(stdout);
  expect(diff).toBe("strict");
  expect(
    results.map(({ name, status }: { name: string; status: string }) => [
      name,
      status,
    ]),
  ).toEqual([
    ["changed.png", "changed"],
    ["same.png", "unchanged"],
  ]);
  expect(statSync(results[0].mask).size).toBeGreaterThan(0);
});
