import { describe, expect, it } from "vitest";
import {
  assertNoThreshold,
  DIFF_PRESET_CONFIGS,
  DIFF_PRESETS,
  getDiffOption,
  getIrisDiffOptions,
  parseDiff,
  validateDiff,
} from "./diff";

describe("validateDiff", () => {
  it.each(DIFF_PRESETS)("accepts the %s preset", (preset) => {
    expect(() => validateDiff(preset)).not.toThrow();
  });

  it.each([
    "1px",
    "20px",
    "0.5%",
    "100%",
    "min(20px, 0.02%)",
    "min(0.02%,20px)",
    " min( 20px , 0.02% ) ",
  ])("accepts the %s area", (minDiffArea) => {
    expect(() =>
      validateDiff({
        detectors: [{ colorThreshold: 0.15, minDiffArea }],
        antialiasing: "subpixel",
      }),
    ).not.toThrow();
  });

  it("accepts up to 8 detectors", () => {
    const detector = { colorThreshold: 0, minDiffArea: "1px" };
    expect(() =>
      validateDiff({ detectors: Array(8).fill(detector) }),
    ).not.toThrow();
    expect(() => validateDiff({ detectors: Array(9).fill(detector) })).toThrow(
      'Invalid diff: "detectors" must be a list of 1 to 8 detectors.',
    );
  });

  it.each([
    [
      "loose",
      'Invalid diff: "loose" is not a preset. Use "strict", "sensitive", "standard", "tolerant" or "relaxed", or an object with "detectors".',
    ],
    [
      0.5,
      'Invalid diff: use a preset ("strict", "sensitive", "standard", "tolerant" or "relaxed") or an object with "detectors".',
    ],
    [
      { preset: "strict" },
      'Invalid diff: a preset is the whole value, like "strict", and can\'t be combined with detectors.',
    ],
    [{ detectors: [] }, '"detectors" must be a list of 1 to 8 detectors.'],
    [
      { detectors: [{ colorThreshold: 0.1, minDiffArea: "1px" }], mode: "x" },
      'Invalid diff: unknown key "mode".',
    ],
    [
      { detectors: ["strict"] },
      'detectors[0] must be an object with "colorThreshold" and "minDiffArea".',
    ],
    [
      { detectors: [{ colorThreshold: 1.5, minDiffArea: "1px" }] },
      "detectors[0].colorThreshold must be a number between 0 and 1.",
    ],
    [
      { detectors: [{ colorThreshold: 0.1 }] },
      "detectors[0].minDiffArea must be a pixel count",
    ],
    [
      { detectors: [{ colorThreshold: 0.1, minDiffArea: "20 px" }] },
      "detectors[0].minDiffArea must be a pixel count",
    ],
    [
      { detectors: [{ colorThreshold: 0.1, minDiffArea: "101%" }] },
      "detectors[0].minDiffArea must be a pixel count",
    ],
    [
      { detectors: [{ colorThreshold: 0.1, minDiffArea: "min(20px, 30px)" }] },
      "detectors[0].minDiffArea must be a pixel count",
    ],
    [
      {
        detectors: [{ colorThreshold: 0.1, minDiffArea: "1px", extra: true }],
      },
      'detectors[0] has an unknown key "extra".',
    ],
    [
      {
        detectors: [{ colorThreshold: 0.1, minDiffArea: "1px" }],
        antialiasing: true,
      },
      '"antialiasing" must be "classic", "subpixel" or "off".',
    ],
  ])("rejects %j", (diff, message) => {
    expect(() => validateDiff(diff)).toThrow(message);
  });
});

describe("parseDiff", () => {
  it("reads a preset", () => {
    expect(parseDiff(" relaxed ")).toBe("relaxed");
  });

  it("reads custom detectors as JSON", () => {
    expect(
      parseDiff(
        '{"detectors":[{"colorThreshold":0.1,"minDiffArea":"10px"}],"antialiasing":"off"}',
      ),
    ).toEqual({
      detectors: [{ colorThreshold: 0.1, minDiffArea: "10px" }],
      antialiasing: "off",
    });
  });

  it("rejects invalid JSON", () => {
    expect(() => parseDiff('{"detectors":')).toThrow(
      "Invalid diff: custom settings must be valid JSON.",
    );
  });

  it("rejects an unknown preset", () => {
    expect(() => parseDiff("0.5")).toThrow('"0.5" is not a preset.');
  });
});

describe("getDiffOption", () => {
  it("returns undefined without a diff", () => {
    expect(getDiffOption({})).toBeUndefined();
  });

  it("returns a valid diff", () => {
    expect(getDiffOption({ diff: "strict" })).toBe("strict");
  });

  it("throws on an invalid diff", () => {
    expect(() =>
      // @ts-expect-error -- not a preset
      getDiffOption({ diff: "loose" }),
    ).toThrow('Invalid diff: "loose" is not a preset.');
  });

  it("throws on the removed threshold", () => {
    const options = { diff: "strict" as const, threshold: 0.5 };
    expect(() => getDiffOption(options)).toThrow(
      'The "threshold" option was removed. Use "diff"',
    );
  });
});

describe("assertNoThreshold", () => {
  it("throws on a threshold, even at 0", () => {
    expect(() => assertNoThreshold({ threshold: 0 })).toThrow(
      'The "threshold" option was removed. Use "diff"',
    );
  });

  it("accepts options without one", () => {
    expect(() => assertNoThreshold({ threshold: null })).not.toThrow();
    expect(() => assertNoThreshold({})).not.toThrow();
  });
});

describe("getIrisDiffOptions", () => {
  it("turns detectors into tiers", () => {
    expect(
      getIrisDiffOptions({
        detectors: [
          { colorThreshold: 0.1, minDiffArea: "5px" },
          { colorThreshold: 0.05, minDiffArea: "1%" },
          { colorThreshold: 0.2, minDiffArea: "min(20px, 0.02%)" },
          { colorThreshold: 0.2, minDiffArea: "min(0.02%, 20px)" },
        ],
        antialiasing: "off",
      }),
    ).toEqual({
      tiers: [
        { threshold: 0.1, minScore: 1, maxIgnoredPixels: 5 },
        { threshold: 0.05, minScore: 0.01 },
        { threshold: 0.2, minScore: 0.0002, maxIgnoredPixels: 20 },
        { threshold: 0.2, minScore: 0.0002, maxIgnoredPixels: 20 },
      ],
      antialiasing: false,
      exactScore: true,
    });
  });

  it("defaults to the classic anti-aliasing", () => {
    expect(
      getIrisDiffOptions({
        detectors: [{ colorThreshold: 0.1, minDiffArea: "5px" }],
      }).antialiasing,
    ).toBe("classic");
  });

  it("spells out a preset", () => {
    expect(getIrisDiffOptions("standard")).toEqual({
      tiers: [
        { threshold: 0.15, minScore: 0.0002, maxIgnoredPixels: 20 },
        { threshold: 0.0225, minScore: 0.03 },
      ],
      antialiasing: "classic",
      exactScore: true,
    });
  });

  it.each(DIFF_PRESETS)("gives the %s preset valid settings", (preset) => {
    expect(() => validateDiff(DIFF_PRESET_CONFIGS[preset])).not.toThrow();
  });
});
