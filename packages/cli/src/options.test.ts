import { InvalidArgumentError } from "commander";
import { describe, expect, it } from "vitest";

import { parseDiffArgument } from "./options";

describe("parseDiffArgument", () => {
  it("reads a preset", () => {
    expect(parseDiffArgument("relaxed")).toBe("relaxed");
  });

  it("reads custom detectors as JSON", () => {
    expect(
      parseDiffArgument(
        '{"detectors":[{"colorThreshold":0.1,"minDiffArea":"min(10px, 0.01%)"}]}',
      ),
    ).toEqual({
      detectors: [{ colorThreshold: 0.1, minDiffArea: "min(10px, 0.01%)" }],
    });
  });

  it("refuses an invalid value with the reason", () => {
    expect(() => parseDiffArgument("0.5")).toThrow(
      new InvalidArgumentError(
        'Invalid diff: "0.5" is not a preset. Use "strict", "sensitive", "standard", "tolerant" or "relaxed", or an object with "detectors".',
      ),
    );
  });
});
