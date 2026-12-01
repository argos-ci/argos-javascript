import type { ArgosAPISchema } from "@argos-ci/api-client";
import type { DiffAntialiasing, DiffPreset } from "@argos-ci/util";
import { describe, expectTypeOf, it } from "vitest";

type Schemas = ArgosAPISchema.components["schemas"];

describe("diff types", () => {
  // Enforced by `check-types`: regenerating the API client with a preset or
  // an anti-aliasing mode the SDK doesn't know fails here.
  // eslint-disable-next-line vitest/expect-expect
  it("match the API", () => {
    expectTypeOf<DiffPreset>().toEqualTypeOf<Schemas["DiffPreset"]>();
    expectTypeOf<DiffAntialiasing>().toEqualTypeOf<
      NonNullable<Schemas["CustomDiffConfig"]["antialiasing"]>
    >();
  });
});
