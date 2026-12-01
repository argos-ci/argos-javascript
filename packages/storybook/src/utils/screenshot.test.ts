import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Page } from "playwright";

const { argosScreenshot } = vi.hoisted(() => ({
  argosScreenshot: vi.fn<
    (
      handler: unknown,
      name: string,
      options?: { diff?: unknown },
    ) => Promise<unknown[]>
  >(async () => []),
}));

vi.mock("@argos-ci/playwright", () => ({
  argosScreenshot,
  DO_NOT_USE_setMetadataConfig: vi.fn(),
}));

vi.mock("./metadata", () => ({
  getArgosStorybookVersion: async () => "0.0.0",
}));

const { storybookArgosScreenshot } = await import("./screenshot");

/** A page where no story mode is set. */
const page = { evaluate: vi.fn(async () => null) } as unknown as Page;

function takeScreenshot(
  mode: "automatic" | "manual",
  parameters: Record<string, unknown>,
  options?: Parameters<typeof storybookArgosScreenshot>[2],
) {
  return storybookArgosScreenshot(
    page,
    {
      mode,
      name: "button--primary",
      browserName: null,
      playwrightLibraries: [],
      setViewportSize: async () => {},
      story: { id: "button--primary", parameters, globals: {} },
    },
    options,
  );
}

/** The `diff` the last screenshot was taken with. */
function getPassedDiff() {
  return argosScreenshot.mock.lastCall?.[2]?.diff;
}

describe("storybookArgosScreenshot", () => {
  beforeEach(() => {
    argosScreenshot.mockClear();
  });

  it.each(["automatic", "manual"] as const)(
    "lets parameters.argos.diff win over the plugin's diff (%s)",
    async (mode) => {
      await takeScreenshot(
        mode,
        { argos: { diff: "relaxed" } },
        { diff: "strict" },
      );
      expect(getPassedDiff()).toBe("relaxed");
    },
  );

  it("keeps the plugin's diff when the story sets none", async () => {
    await takeScreenshot("automatic", { argos: {} }, { diff: "strict" });
    expect(getPassedDiff()).toBe("strict");
  });

  it("passes custom detectors through", async () => {
    const diff = {
      detectors: [{ colorThreshold: 0.1, minDiffArea: "10px" as const }],
    };
    await takeScreenshot("automatic", { argos: { diff } });
    expect(getPassedDiff()).toEqual(diff);
  });
});
