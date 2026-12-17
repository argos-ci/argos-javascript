import type { Plugin } from "vitest/config";
import type { BrowserCommand } from "vitest/node";
import {
  storybookArgosScreenshot,
  type ArgosScreenshotOptions,
  type StorybookScreenshotContext,
} from "./utils/screenshot";
import {
  getFitToContentFromParameters,
  type FitToContent,
} from "./utils/parameters";
import type { Frame } from "playwright";
import {
  ArgosReporter,
  type ArgosReporterConfig,
  type ArgosVitestPluginOptions as ArgosVitestSdkPluginOptions,
} from "@argos-ci/vitest/plugin";
import {
  resetTesterScale,
  setIframeViewportSize,
  fitIframeToContent,
  setupBalancing,
} from "@argos-ci/vitest/internal";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type { ArgosScreenshotOptions };

export type ArgosScreenshotCommandArgs = [
  Pick<StorybookScreenshotContext<Frame>, "name" | "story" | "test" | "mode">,
];

export interface ArgosVitestPluginOptions
  extends
    ArgosReporterConfig,
    ArgosScreenshotOptions,
    Pick<ArgosVitestSdkPluginOptions, "balancing"> {
  /**
   * Upload the report to Argos.
   * @default false
   */
  uploadToArgos?: boolean;
}

/**
 * Create a command for taking Argos screenshots in Vitest.
 */
export const createArgosScreenshotCommand = (
  pluginOptions?: ArgosVitestPluginOptions,
): BrowserCommand<ArgosScreenshotCommandArgs> => {
  const screenshotOptions = pluginOptions ?? {};
  return async (ctx, testContext) => {
    const frame = await ctx.frame();
    // Get the fitToContent option from the story parameters.
    const fitToContent = getFitToContentFromParameters(
      testContext.story.parameters,
    );
    const after = await resetTesterScale(ctx);

    const options = applyFitToContent(screenshotOptions, fitToContent);
    // The story renders inside an `<iframe data-vitest="true">` on the host page
    // and we screenshot the iframe's `<body>`. Anything overflowing the iframe box
    // is not painted, so the screenshot gets cut. `setViewportSize` grows the iframe
    // *before* `argosCSS` (which injects `fitToContent`'s `zoom`) is applied, so it
    // can't account for the final content size. Re-fit the iframe here, once the
    // content has settled, so the whole story is painted.
    const userBeforeScreenshot = options?.beforeScreenshot;
    const optionsWithFit: ArgosScreenshotOptions = {
      ...options,
      beforeScreenshot: async (api) => {
        await userBeforeScreenshot?.(api);
        // Stabilize before measuring: `beforeScreenshot` runs *before* the SDK
        // waits for images and fonts, and an image that has not loaded yet
        // takes no space. Sizing the iframe from that layout leaves it too
        // small for the final story, and the rest is never painted.
        await api.runStabilization();
        // `fitToContent` fits the content in both dimensions, so the iframe must
        // also grow horizontally to paint content wider than the viewport.
        // Without `fitToContent` we keep the viewport width to match Playwright's
        // `fullPage` semantics (full height, viewport width).
        await fitIframeToContent(ctx, { fitWidth: Boolean(fitToContent) });
      },
    };

    try {
      return await storybookArgosScreenshot(
        frame,
        {
          ...testContext,
          // Each browser of `browser.instances` runs as a project of its own,
          // whose config names its browser.
          browserName: ctx.project.config.browser.name || null,
          playwrightLibraries: ["@storybook/addon-vitest"],
          setViewportSize: async (size) => {
            await setIframeViewportSize(ctx, size, {
              fullPage: screenshotOptions.fullPage ?? !fitToContent,
            });
          },
        },
        optionsWithFit,
      );
    } finally {
      // The iframe was grown to fit the story, so restore it: Vitest reuses the
      // same iframe for every story in the file, and a leftover size would pad
      // the next screenshots with blank space.
      await setIframeViewportSize(ctx, "initial");
      await after();
    }
  };
};

/**
 * Apply fitToContent options to the screenshot options.
 */
function applyFitToContent(
  options: ArgosScreenshotOptions | undefined,
  fitToContent: FitToContent | null,
): ArgosScreenshotOptions | undefined {
  if (!fitToContent) {
    return options;
  }

  const { padding, zoom } = fitToContent;
  return {
    ...options,
    element: "body",
    argosCSS:
      `body { padding: ${padding}px; width: fit-content; height: fit-content; min-height: initial; zoom: ${zoom}; }` +
      (options?.argosCSS ?? ""),
  };
}

const cwd = process.cwd();

export function argosVitestPlugin(options?: ArgosVitestPluginOptions): Plugin {
  const {
    root: unresolvedRoot = "./screenshots",
    uploadToArgos,
    balancing,
    ...otherOptions
  } = options ?? {};
  const root = resolve(cwd, unresolvedRoot);
  const distDir = dirname(fileURLToPath(import.meta.url));
  const setupFile = resolve(distDir, "./vitest-setup-file.mjs");
  const previewSetupFile = resolve(distDir, "./vitest-setup-preview-file.mjs");
  // Balancing reads its durations from the test reports, so it uploads them
  // even when the build isn't uploaded.
  const reporter =
    uploadToArgos || balancing
      ? new ArgosReporter({
          ...otherOptions,
          root,
          uploadToArgos: Boolean(uploadToArgos),
        })
      : null;
  return {
    name: "@argos-ci/storybook/vitest-plugin",
    configureVitest({ vitest, project }) {
      // Ahead of the setup files that load the preview. See
      // `vitest-setup-preview-file.ts`.
      project.config.setupFiles.unshift(previewSetupFile);
      // After them: `afterEach` hooks run in reverse registration order, so
      // registering last is what makes the screenshot happen before Storybook
      // unmounts the story.
      project.config.setupFiles.push(setupFile);

      // Each browser of `browser.instances` is a project of its own, and this
      // hook runs for every project: add the reporter only once, or the
      // screenshots would be uploaded once per browser.
      if (reporter && !vitest.config.reporters.includes(reporter)) {
        vitest.config.reporters.push(reporter);
      }

      if (balancing) {
        setupBalancing(vitest, otherOptions);
      }
    },
    config() {
      return {
        optimizeDeps: {
          include: [
            "@argos-ci/storybook/internal/vitest-setup-file",
            "@argos-ci/storybook/internal/vitest-setup-preview-file",
          ],
        },
        test: {
          browser: {
            commands: {
              argosStorybookScreenshot: createArgosScreenshotCommand({
                ...otherOptions,
                root,
              }),
            },
          },
        },
      };
    },
  };
}
