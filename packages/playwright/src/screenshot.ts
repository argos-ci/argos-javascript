import type {
  Page,
  PageScreenshotOptions,
  LocatorScreenshotOptions,
  ElementHandle,
  Locator,
  Frame,
} from "@playwright/test";
import {
  type ViewportOption,
  resolveViewport,
  type StabilizationPluginOptions,
  type StabilizationContext,
} from "@argos-ci/browser";
import {
  getDiffOption,
  getMetadataPath,
  getScreenshotName,
  normalizeBaseNames,
  resolvePaddingOption,
  writeMetadata,
  type DiffConfig,
  type ElementPadding,
  type ScreenshotMetadata,
} from "@argos-ci/util";
import { getAttachmentName, type ArgosAttachment } from "./attachment";
import {
  applyHelpers,
  attachAttachments,
  beforeAll,
  beforeEach,
  checkIsElementHandle,
  checkIsFrame,
  checkIsLocator,
  checkIsPage,
  checkIsUsingArgosReporter,
  getLocatorHandler,
  getPage,
  getPathAndMetadata,
  getSnapshotNames,
  getTestInfo,
  PNG_EXTENSION,
  prepare,
  screenshotElementWithPadding,
  screenshotToSnapshotPath,
  setViewportSize,
  takeCaptureIndex,
  toLocator,
  waitForReadiness,
} from "./util";
import { writeFile } from "node:fs/promises";

const DEFAULT_SCREENSHOT_ROOT = "./screenshots";

type LocatorOptions = Parameters<Page["locator"]>[1];

type ScreenshotOptions<
  TBase extends PageScreenshotOptions | LocatorScreenshotOptions,
> = Omit<TBase, "encoding" | "type" | "omitBackground" | "path" | "mask">;

export type ArgosScreenshotOptions = {
  /**
   * `Locator` or string selector of the element to take a screenshot of.
   * Passing an `ElementHandle` is discouraged, use a `Locator` instead.
   */
  element?: string | ElementHandle | Locator;

  /**
   * Space to capture around the element, in CSS pixels, to include shadows,
   * outlines or anything overflowing its box. Requires `element`.
   * A number applies to every side. An array follows the CSS `padding`
   * shorthand: `[vertical, horizontal]`, `[top, horizontal, bottom]` or
   * `[top, right, bottom, left]`.
   * The captured area is clamped to the page, or to the frame when taking the
   * screenshot of a frame.
   * @example
   *    argosScreenshot(page, "dialog", {
   *      element: page.getByRole("dialog"),
   *      padding: 16,
   *    })
   */
  padding?: ElementPadding;

  /**
   * Viewports to take screenshots of.
   * Not supported on pages without a viewport, such as Electron windows.
   */
  viewports?: ViewportOption[];

  /**
   * Capture an ARIA snapshot along with the screenshot.
   * ARIA snapshots attached to a screenshot are free: they are not billed.
   * When using the viewports setting, one ARIA snapshot is taken per viewport.
   * @see https://playwright.dev/docs/aria-snapshots#aria-snapshots
   * @default false
   */
  ariaSnapshot?: boolean;

  /**
   * Custom CSS evaluated during the screenshot process.
   */
  argosCSS?: string;

  /**
   * Elements to hide from the screenshot, as `Locator`s or string selectors.
   * Hidden elements keep their space in the layout, like with the
   * `data-visual-test="transparent"` helper.
   * Selectors that match nothing are ignored.
   * @example
   *    argosScreenshot(page, "home", {
   *      hide: ["#clock", page.getByTestId("avatar")],
   *    })
   */
  hide?: (string | Locator)[];

  /**
   * Elements to remove from the screenshot, as `Locator`s or string selectors.
   * Removed elements no longer take space in the layout, like with the
   * `data-visual-test="removed"` helper.
   * Selectors that match nothing are ignored.
   * @example
   *    argosScreenshot(page, "home", { remove: [".cookie-banner"] })
   */
  remove?: (string | Locator)[];

  /**
   * Elements to cover with a box when the screenshot is taken, as `Locator`s
   * or string selectors, like with the `data-visual-test="blackout"` helper.
   * Selectors that match nothing are ignored.
   * @see https://playwright.dev/docs/api/class-page#page-screenshot-option-mask
   * @example
   *    argosScreenshot(page, "home", { mask: ["#map", page.getByRole("img")] })
   */
  mask?: (string | Locator)[];

  /**
   * Disable hover effects by moving the mouse to the top-left corner of the document.
   * @default true
   */
  disableHover?: boolean;

  /**
   * How this screenshot is compared with its baseline: a preset name or
   * custom detectors. Wins over the global `diff` and the project settings.
   * @example
   *    argosScreenshot(page, "chart", { diff: "relaxed" })
   * @see https://argos-ci.com/docs/learn/platform-fundamentals/how-argos-detects-visual-differences#diff-settings
   */
  diff?: DiffConfig;

  /**
   * Name, or list of names, to compare this screenshot against instead of its
   * own name. A list is tried in order and the first name found in the baseline
   * build wins, which lets a brand new screenshot fall back to an existing one
   * rather than showing up as added.
   *
   * The screenshot's own name is not implicitly included: list it first to keep
   * comparing against itself when it exists.
   *
   * @example
   *    // Compare "home-variant-b" against itself, or against "home" if it is new.
   *    argosScreenshot(page, "home-variant-b", {
   *      baseName: ["home-variant-b", "home"],
   *    })
   */
  baseName?: string | string[];

  /**
   * Folder where the screenshots will be saved if not using the Argos reporter.
   * @default "./screenshots"
   */
  root?: string;

  /**
   * Tag or array of tags to attach to the screenshot.
   */
  tag?: string | string[];

  /**
   * Language of the page, as a BCP 47 language tag (`"en"`, `"fr-CH"`).
   * Argos lets you filter screenshots by language.
   * @default The `lang` attribute of the page's `<html>` element.
   */
  locale?: string;

  /**
   * Description of the screenshot, shown next to it when reviewing the build
   * in Argos.
   */
  description?: string;

  /**
   * Wait for the UI to stabilize before taking the screenshot.
   * Set to `false` to disable stabilization.
   * Pass an object to customize the stabilization.
   * @default true
   */
  stabilize?: boolean | StabilizationPluginOptions;

  /**
   * Run a function before taking the screenshot.
   * When using viewports, this function will run before taking screenshots on each viewport.
   */
  beforeScreenshot?: (api: {
    /**
     * Run Argos stabilization algorithm.
     * Accepts an object to customize the stabilization.
     * Note that this function is independent of the `stabilize` option.
     */
    runStabilization: (options?: StabilizationPluginOptions) => Promise<void>;
  }) => Promise<void> | void;

  /**
   * Run a function after taking the screenshot.
   * When using viewports, this function will run after taking screenshots on each viewport.
   */
  afterScreenshot?: () => Promise<void> | void;
} & LocatorOptions &
  ScreenshotOptions<LocatorScreenshotOptions> &
  ScreenshotOptions<PageScreenshotOptions>;

/**
 * Stabilize the UI and take a screenshot of the application under test.
 *
 * @example
 *    argosScreenshot(page, "my-screenshot")
 *    argosScreenshot(page.getByRole("dialog"), "dialog")
 * @see https://argos-ci.com/docs/reference/playwright
 */
export async function argosScreenshot(
  /**
   * Playwright `page` or `frame` object.
   * A `Locator` takes a screenshot of its element, like the `element` option.
   */
  handler: Page | Frame | Locator,
  /**
   * Name of the screenshot. Must be unique.
   */
  name: string,
  /**
   * Options for the screenshot.
   */
  options: ArgosScreenshotOptions = {},
): Promise<ArgosAttachment[]> {
  if (!handler) {
    throw new Error("A Playwright `handler` object is required.");
  }

  // `argosScreenshot(locator, name)` is a shortcut for an element screenshot.
  if (checkIsLocator(handler)) {
    if (options.element !== undefined) {
      throw new Error(
        "The `element` option can't be used when the handler is a `Locator`. Pass the page instead.",
      );
    }
    return argosScreenshot(await getLocatorHandler(handler), name, {
      ...options,
      element: handler,
    });
  }

  const {
    element,
    padding,
    has,
    hasText,
    hasNot,
    hasNotText,
    viewports,
    argosCSS: _argosCSS,
    root = DEFAULT_SCREENSHOT_ROOT,
    ariaSnapshot,
    disableHover = true,
    baseName,
    hide,
    remove,
    mask = [],
    ...playwrightOptions
  } = options;

  const baseNames = normalizeBaseNames(baseName);
  const diff = getDiffOption(options);

  if (!name) {
    throw new Error("The `name` argument is required.");
  }
  const paddingSides = resolvePaddingOption({
    padding,
    element,
    clip: playwrightOptions.clip,
  });
  if (viewports) {
    if (checkIsFrame(handler)) {
      throw new Error(`viewports option is not supported with an iframe`);
    }
    // A page without a viewport (Electron window, `viewport: null`) is sized
    // by its window. Setting one can't be undone: the page would stop
    // following its window and lose its device scale factor.
    if (!handler.viewportSize()) {
      throw new Error(
        `viewports option is not supported on a page without a viewport, such as an Electron window`,
      );
    }
  }

  const elementTarget =
    typeof element === "string"
      ? handler.locator(element, { has, hasText, hasNot, hasNotText })
      : element;
  const screenshotTarget =
    elementTarget ??
    (checkIsFrame(handler) ? handler.locator("body") : handler);

  const testInfo = await getTestInfo();

  // One index per call, not per file: the viewport variants below are the same
  // step of the journey seen at several widths, so they share it.
  const captureIndex = takeCaptureIndex(testInfo);

  const useArgosReporter = checkIsUsingArgosReporter(testInfo);

  await prepare({ handler, useArgosReporter, root });

  const fullPage =
    options.fullPage !== undefined
      ? options.fullPage
      : screenshotTarget === handler;

  const context = getStabilizationContext(options);
  const afterAll = await beforeAll(handler, context, { disableHover });

  const stabilizeAndScreenshot = async (
    name: string,
    baseNames: string[] | null,
  ) => {
    const names = getSnapshotNames(name, testInfo, baseNames);
    const { path: screenshotPath, metadata } = await getPathAndMetadata({
      handler,
      extension: PNG_EXTENSION,
      root,
      names,
      testInfo,
      useArgosReporter,
      captureIndex,
    });

    if (options.tag) {
      metadata.tags = Array.isArray(options.tag) ? options.tag : [options.tag];
    }

    if (options.description) {
      metadata.description = options.description;
    }

    if (options.locale) {
      metadata.locale = options.locale;
    }

    if (diff !== undefined) {
      metadata.transient.diff = diff;
    }

    await options.beforeScreenshot?.({
      runStabilization: (stabilizationOptions) =>
        waitForReadiness(
          handler,
          getStabilizationContext({
            ...options,
            stabilize: stabilizationOptions ?? options.stabilize,
          }),
        ),
    });

    await waitForReadiness(handler, context);
    await applyHelpers(handler, { hide, remove });
    const afterEach = await beforeEach(handler, context);
    await waitForReadiness(handler, context);

    const screenshotOptions: PageScreenshotOptions = {
      type: "png",
      fullPage,
      animations: "disabled",
      ...playwrightOptions,
      // Last, so a `path` in untyped options can't change where it is written.
      path: screenshotPath,
      // Extend the `blackout` helper mask, don't replace it.
      mask: ['[data-visual-test="blackout"]', ...mask].map((target) =>
        toLocator(handler, target),
      ),
    };

    const [snapshotPath] = await Promise.all([
      (async () => {
        if (!ariaSnapshot) {
          return null;
        }
        const snapshotTarget = checkIsPage(screenshotTarget)
          ? screenshotTarget.locator("body")
          : screenshotTarget;

        if (checkIsElementHandle(snapshotTarget)) {
          throw new Error(
            `Element handle is not supported with "ariaSnapshot" option. Use a Locator instead.`,
          );
        }

        const snapshotPath = screenshotToSnapshotPath(screenshotPath);
        const snapshotMetadata: ScreenshotMetadata = {
          ...metadata,
          transient: {
            parentName: `${names.name}${PNG_EXTENSION}`,
            ...(names.baseNames
              ? {
                  baseName: names.baseNames.map((baseName) =>
                    screenshotToSnapshotPath(`${baseName}${PNG_EXTENSION}`),
                  ),
                }
              : {}),
          },
        };

        await Promise.all([
          snapshotTarget.ariaSnapshot().then((snapshot) => {
            return writeFile(snapshotPath, snapshot, "utf-8");
          }),
          writeMetadata(snapshotPath, snapshotMetadata),
        ]);

        return snapshotPath;
      })(),
      elementTarget && paddingSides
        ? screenshotElementWithPadding({
            page: getPage(handler),
            element: elementTarget,
            padding: paddingSides,
            options: screenshotOptions,
          })
        : screenshotTarget.screenshot(screenshotOptions),
      writeMetadata(screenshotPath, metadata),
    ]);

    const attachments: ArgosAttachment[] = [
      {
        name: getAttachmentName(names.name, "screenshot"),
        contentType: "image/png",
        path: screenshotPath,
      },
      {
        name: getAttachmentName(names.name, "screenshot/metadata"),
        contentType: "application/json",
        path: getMetadataPath(screenshotPath),
      },
    ];

    if (snapshotPath) {
      attachments.push(
        {
          name: getAttachmentName(names.name, "aria"),
          contentType: "application/yaml",
          path: snapshotPath,
        },
        {
          name: getAttachmentName(names.name, "aria/metadata"),
          contentType: "application/json",
          path: getMetadataPath(snapshotPath),
        },
      );
    }

    await attachAttachments({ attachments, testInfo, useArgosReporter });

    await afterEach();
    await options.afterScreenshot?.();

    return attachments;
  };

  const allAttachments: ArgosAttachment[] = [];

  // If no viewports are specified, take a single screenshot
  if (viewports) {
    const page = getPage(handler);
    const originalViewportSize = page.viewportSize();
    // Take screenshots for each viewport
    for (const viewport of viewports) {
      const viewportSize = resolveViewport(viewport);
      await setViewportSize(page, viewportSize);
      // The viewport suffix is part of the name, so the baselines need it too.
      const attachments = await stabilizeAndScreenshot(
        getScreenshotName(name, { viewportWidth: viewportSize.width }),
        baseNames?.map((baseName) =>
          getScreenshotName(baseName, { viewportWidth: viewportSize.width }),
        ) ?? null,
      );
      allAttachments.push(...attachments);
    }

    // Restore the original viewport size
    if (originalViewportSize) {
      await setViewportSize(page, originalViewportSize);
    }
  } else {
    const attachments = await stabilizeAndScreenshot(name, baseNames);
    allAttachments.push(...attachments);
  }

  await afterAll();

  return allAttachments;
}

/**
 * Get the stabilization context from the options.
 */
function getStabilizationContext(
  options: ArgosScreenshotOptions,
): StabilizationContext {
  const { fullPage, argosCSS, stabilize, viewports } = options;
  return {
    fullPage,
    argosCSS,
    viewports,
    options: stabilize,
  };
}
