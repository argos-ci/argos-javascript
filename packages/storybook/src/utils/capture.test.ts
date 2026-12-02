import { afterEach, describe, expect, it } from "vitest";
import { ARGOS_CAPTURE_GLOBAL, isArgos, markArgosCapture } from "./capture";

afterEach(() => {
  delete (globalThis as Record<string, unknown>)[ARGOS_CAPTURE_GLOBAL];
});

describe("isArgos", () => {
  it("is false outside an Argos capture", () => {
    expect(isArgos()).toBe(false);
  });

  it("is true once the capture is marked", () => {
    markArgosCapture(ARGOS_CAPTURE_GLOBAL);

    expect(isArgos()).toBe(true);
  });
});
