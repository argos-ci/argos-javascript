import { InvalidArgumentError } from "commander";
import { describe, expect, it } from "vitest";
import { getIgnoreUploadFailuresSource, parseDiffArgument } from "./upload";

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

describe("getIgnoreUploadFailuresSource", () => {
  it("returns null by default", () => {
    expect(getIgnoreUploadFailuresSource({}, {})).toBeNull();
  });

  it("prefers the flag over the environment variable", () => {
    expect(
      getIgnoreUploadFailuresSource(
        { ignoreUploadFailures: true },
        { ARGOS_IGNORE_UPLOAD_FAILURES: "false" },
      ),
    ).toBe("--ignore-upload-failures");
  });

  it.each([
    ["true", "ARGOS_IGNORE_UPLOAD_FAILURES"],
    ["TRUE", "ARGOS_IGNORE_UPLOAD_FAILURES"],
    ["1", "ARGOS_IGNORE_UPLOAD_FAILURES"],
    ["false", null],
    ["False", null],
    ["", null],
  ])("reads ARGOS_IGNORE_UPLOAD_FAILURES=%j as %j", (value, expected) => {
    expect(
      getIgnoreUploadFailuresSource(
        {},
        { ARGOS_IGNORE_UPLOAD_FAILURES: value },
      ),
    ).toBe(expected);
  });
});
