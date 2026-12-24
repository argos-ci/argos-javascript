import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserCommandContext } from "vitest/node";

const { argosScreenshot, setMetadataConfig, resolveStorybookLibrary } =
  vi.hoisted(() => ({
    argosScreenshot: vi.fn(),
    setMetadataConfig: vi.fn(),
    resolveStorybookLibrary: vi.fn(),
  }));

vi.mock("@argos-ci/playwright", () => ({
  argosScreenshot,
  DO_NOT_USE_setMetadataConfig: setMetadataConfig,
}));

vi.mock("./version", () => ({
  getArgosVitestVersion: vi.fn().mockResolvedValue("0.0.0-test"),
  resolveStorybookLibrary,
}));

const TEST_PATH = "/project/src/Button.test.tsx";

import { createArgosScreenshotCommand } from "./command";

function createCtx(browserName = "chromium") {
  const evaluate = vi.fn().mockResolvedValue(undefined);
  const frame = { __brand: "frame" };
  const ctx = {
    page: { evaluate },
    frame: vi.fn().mockResolvedValue(frame),
    testPath: TEST_PATH,
    // Each browser of `browser.instances` is a project of its own.
    project: {
      config: { browser: { name: browserName } },
    },
  } as unknown as BrowserCommandContext;
  return { ctx, evaluate, frame };
}

describe("createArgosScreenshotCommand", () => {
  beforeEach(() => {
    argosScreenshot.mockReset().mockResolvedValue([
      { name: "argos-screenshot", contentType: "image/png", path: "/x.png" },
      {
        name: "argos-screenshot/metadata",
        contentType: "application/json",
        path: "/x.json",
      },
    ]);
    setMetadataConfig.mockReset();
    resolveStorybookLibrary.mockReset().mockResolvedValue(null);
  });

  it("throws when the name is missing", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx();
    await expect(command(ctx, "")).rejects.toThrow("name");
  });

  it("merges per-call options over plugin defaults and preserves node-only hooks", async () => {
    const pluginBeforeScreenshot = vi.fn();
    const command = createArgosScreenshotCommand({
      element: "#plugin-default",
      diff: "relaxed",
      beforeScreenshot: pluginBeforeScreenshot,
    });
    const { ctx, frame } = createCtx();

    await command(ctx, "shot", { element: "#per-call" });

    expect(argosScreenshot).toHaveBeenCalledTimes(1);
    const [passedFrame, name, opts] = argosScreenshot.mock.calls[0]!;
    expect(passedFrame).toBe(frame);
    expect(name).toBe("shot");
    // Per-call option wins over the plugin default.
    expect(opts.element).toBe("#per-call");
    // Plugin-only (node-side) option is preserved.
    expect(opts.diff).toBe("relaxed");
    // Vitest-specific options are stripped before reaching Playwright.
    expect(opts.viewports).toBeUndefined();
    expect(opts.fullPage).toBeUndefined();
    // The node-only hook is wrapped, not dropped: invoking it runs the plugin hook.
    expect(typeof opts.beforeScreenshot).toBe("function");
    await opts.beforeScreenshot({ runStabilization: vi.fn() });
    expect(pluginBeforeScreenshot).toHaveBeenCalledTimes(1);
  });

  it("ignores a root sent by the browser", async () => {
    const command = createArgosScreenshotCommand({ root: "/abs/screenshots" });
    const { ctx } = createCtx();

    const options: object = { root: "/other" };
    await command(ctx, "shot", options);

    const [, , opts] = argosScreenshot.mock.calls[0]!;
    expect(opts.root).toBe("/abs/screenshots");
  });

  it("sets the Argos SDK metadata before capturing", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx();

    await command(ctx, "shot");

    expect(setMetadataConfig).toHaveBeenCalled();
    const metadata = setMetadataConfig.mock.calls.at(-1)![0];
    expect(metadata.sdk).toEqual({
      name: "@argos-ci/vitest",
      version: "0.0.0-test",
    });
    expect(metadata.playwrightLibraries).toEqual(["vitest"]);
    expect(metadata.story).toBeUndefined();
  });

  it("reports a screenshot of a story with the Storybook library resolved from the test file", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx();
    const storybookLibrary = { name: "storybook", version: "10.6.1" };
    resolveStorybookLibrary.mockResolvedValue(storybookLibrary);
    const storybook = {
      source: "portable-stories" as const,
      story: { id: "components-button--primary", tags: ["dev"], play: false },
    };

    await command(ctx, "shot", {}, null, 0, storybook);

    expect(resolveStorybookLibrary).toHaveBeenCalledWith(storybook, TEST_PATH);
    const metadata = setMetadataConfig.mock.calls.at(-1)![0];
    expect(metadata.sdk.name).toBe("@argos-ci/vitest");
    expect(metadata.automationLibrary).toEqual(storybookLibrary);
    expect(metadata.story).toEqual(storybook.story);
  });

  it("reports a story without a stable id as Storybook, without story metadata", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx();
    resolveStorybookLibrary.mockResolvedValue({
      name: "storybook",
      version: "10.6.1",
    });

    await command(ctx, "shot", {}, null, 0, {
      source: "portable-stories",
      story: null,
    });

    const metadata = setMetadataConfig.mock.calls.at(-1)![0];
    expect(metadata.automationLibrary?.name).toBe("storybook");
    expect(metadata.story).toBeUndefined();
  });

  it("falls back to Vitest when Storybook cannot be resolved", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx();

    await command(ctx, "shot", {}, null, 0, {
      source: "portable-stories",
      story: null,
    });

    const metadata = setMetadataConfig.mock.calls.at(-1)![0];
    expect(metadata.automationLibrary).toBeUndefined();
    expect(metadata.playwrightLibraries).toEqual(["vitest"]);
  });

  it("waits for stabilization before sizing the iframe to the content", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx, evaluate } = createCtx();

    await command(ctx, "shot");

    const [, , opts] = argosScreenshot.mock.calls[0]!;
    const evaluateCallsBefore = evaluate.mock.calls.length;
    const runStabilization = vi.fn(async () => {
      // Nothing has been measured yet: content that is still loading (images,
      // fonts) would make the page look shorter than it ends up being.
      expect(evaluate).toHaveBeenCalledTimes(evaluateCallsBefore);
    });

    await opts.beforeScreenshot({ runStabilization });

    expect(runStabilization).toHaveBeenCalledTimes(1);
    // The iframe is only grown once the content has settled.
    expect(evaluate.mock.calls.length).toBeGreaterThan(evaluateCallsBefore);
  });

  it("restores the iframe size once the screenshot is taken", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx, evaluate } = createCtx();

    await command(ctx, "shot");

    // Vitest reuses the same iframe for every test in the file, so the size it
    // was grown to must not leak into the next screenshot.
    const sizes = evaluate.mock.calls.map((call) => call[1]?.size);
    expect(sizes).toContain("initial");
  });

  it("takes one screenshot per viewport with viewport-suffixed names", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx();

    const attachments = await command(ctx, "resp", {
      viewports: [
        { width: 320, height: 480 },
        { width: 1280, height: 800 },
      ],
    });

    expect(argosScreenshot).toHaveBeenCalledTimes(2);
    const names = argosScreenshot.mock.calls.map((call) => call[1]);
    expect(names).toEqual(["resp vw-320", "resp vw-1280"]);
    // Each viewport records its size in the metadata.
    const viewports = setMetadataConfig.mock.calls.map(
      (call) => call[0].viewport,
    );
    expect(viewports).toContainEqual({ width: 320, height: 480 });
    expect(viewports).toContainEqual({ width: 1280, height: 800 });
    // Attachments from every viewport are returned.
    expect(attachments).toHaveLength(4);
  });

  it("adds the browser to the name and the baselines outside Chromium", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx("firefox");

    await command(ctx, "shot", { baseName: ["shot-variant", "shot"] });

    const [, name, opts] = argosScreenshot.mock.calls[0]!;
    expect(name).toBe("shot browser-[firefox]");
    expect(opts.baseName).toEqual([
      "shot-variant browser-[firefox]",
      "shot browser-[firefox]",
    ]);
  });

  it("keeps the name and the baselines of Chromium", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx("chromium");

    await command(ctx, "shot", { baseName: "base" });

    const [, name, opts] = argosScreenshot.mock.calls[0]!;
    expect(name).toBe("shot");
    expect(opts.baseName).toEqual(["base"]);
  });

  it("puts the browser before the viewport, in the name and the baselines", async () => {
    const command = createArgosScreenshotCommand();
    const { ctx } = createCtx("webkit");

    await command(ctx, "resp", {
      viewports: [{ width: 320, height: 480 }],
      baseName: "base",
    });

    const [, name, opts] = argosScreenshot.mock.calls[0]!;
    expect(name).toBe("resp browser-[webkit] vw-320");
    expect(opts.baseName).toEqual(["base browser-[webkit] vw-320"]);
  });
});
