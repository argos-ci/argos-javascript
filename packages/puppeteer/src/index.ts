import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
import type { ElementHandle, Page, ScreenshotOptions } from "puppeteer";
import { createRequire } from "node:module";
import {
  type ViewportOption,
  resolveViewport,
  type ArgosGlobal,
  type ArgosHelper,
  getGlobalScript,
  type ViewportSize,
  type StabilizationPluginOptions,
  type StabilizationContext,
} from "@argos-ci/browser";
import {
  type DiffConfig,
  type ElementPadding,
  type PaddingSides,
  type ScreenshotMetadata,
  getDiffOption,
  getPaddedClip,
  getScreenshotName,
  normalizeBaseNames,
  readVersionFromPackage,
  resolvePaddingOption,
  writeMetadata,
} from "@argos-ci/util";

const require = createRequire(import.meta.url);

/**
 * Inject Argos script into the page.
 */
async function injectArgos(page: Page) {
  const injected = await page.evaluate(
    () => typeof (window as any).__ARGOS__ !== "undefined",
  );
  if (injected) {
    return;
  }
  await page.addScriptTag({ content: getGlobalScript() });
}

/**
 * Accepts all Puppeteer screenshot options and adds Argos-specific options.
 */
export type ArgosScreenshotOptions = Omit<
  ScreenshotOptions,
  "encoding" | "type" | "omitBackground" | "path"
> & {
  /**
   * ElementHandle or string selector of the element to take a screenshot of.
   */
  element?: string | ElementHandle;

  /**
   * Space to capture around the element, in CSS pixels, to include shadows,
   * outlines or anything overflowing its box. Requires `element`.
   * A number applies to every side. An array follows the CSS `padding`
   * shorthand: `[vertical, horizontal]`, `[top, horizontal, bottom]` or
   * `[top, right, bottom, left]`.
   * The captured area is clamped to the page.
   * @example
   *    argosScreenshot(page, "dialog", { element: "[role=dialog]", padding: 16 })
   */
  padding?: ElementPadding;

  /**
   * Viewports to take screenshots of.
   */
  viewports?: ViewportOption[];

  /**
   * Custom CSS evaluated during the screenshot process.
   */
  argosCSS?: string;

  /**
   * Elements to hide from the screenshot, as `ElementHandle`s or string selectors.
   * Hidden elements keep their space in the layout, like with the
   * `data-visual-test="transparent"` helper.
   * Selectors that match nothing are ignored.
   * @example
   *    argosScreenshot(page, "home", { hide: ["#clock", ".avatar"] })
   */
  hide?: (string | ElementHandle)[];

  /**
   * Elements to remove from the screenshot, as `ElementHandle`s or string selectors.
   * Removed elements no longer take space in the layout, like with the
   * `data-visual-test="removed"` helper.
   * Selectors that match nothing are ignored.
   * @example
   *    argosScreenshot(page, "home", { remove: [".cookie-banner"] })
   */
  remove?: (string | ElementHandle)[];

  /**
   * Elements to cover with a box when the screenshot is taken, as
   * `ElementHandle`s or string selectors, like with the
   * `data-visual-test="blackout"` helper.
   * Selectors that match nothing are ignored.
   * @example
   *    argosScreenshot(page, "home", { mask: ["#map", ".ad"] })
   */
  mask?: (string | ElementHandle)[];

  /**
   * Color of the box covering the masked elements, in CSS color format.
   * @default "#FF00FF"
   */
  maskColor?: string;

  /**
   * Disable hover effects by moving the mouse to the top-left corner of the page.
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
   * Wait for the UI to stabilize before taking the screenshot.
   * Set to `false` to disable stabilization.
   * Pass an object to customize the stabilization.
   * @default true
   */
  stabilize?: boolean | StabilizationPluginOptions;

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
};

async function getPuppeteerVersion(): Promise<string> {
  const pkgPath = require.resolve("puppeteer/package.json");
  return readVersionFromPackage(pkgPath);
}

async function getArgosPuppeteerVersion(): Promise<string> {
  const pkgPath = require.resolve("@argos-ci/puppeteer/package.json");
  return readVersionFromPackage(pkgPath);
}

function getViewport(page: Page) {
  const viewport = page.viewport();
  if (!viewport) {
    throw new Error("Can't take screenshots without a viewport.");
  }
  return viewport;
}

async function getBrowserInfo(page: Page) {
  const rawVersion = await page.browser().version();
  const [browserName, browserVersion] = rawVersion.split("/");
  return { browserName, browserVersion };
}

async function getScreenshotPath(name: string) {
  if (name.endsWith(".png")) {
    return name;
  }

  const screenshotFolder = resolve(process.cwd(), "screenshots/argos");
  await mkdir(screenshotFolder, { recursive: true });
  return resolve(screenshotFolder, name + ".png");
}

function checkIsFullPage(options: ArgosScreenshotOptions) {
  return options.fullPage !== undefined
    ? options.fullPage
    : options.element === undefined;
}

/**
 * Sets the viewport size and waits for the visual viewport to match the specified dimensions.
 * @returns A promise that resolves when the viewport size has been successfully set and matched.
 */
async function setViewportSize(page: Page, viewportSize: ViewportSize) {
  await page.setViewport(viewportSize);
  await page.waitForFunction(
    ({ width, height }) =>
      window.innerWidth === width && window.innerHeight === height,
    {},
    { width: viewportSize.width, height: viewportSize.height },
  );
}

/**
 * Get the stabilization context from the options.
 */
function getStabilizationContext(
  options: ArgosScreenshotOptions,
): StabilizationContext {
  const { argosCSS, viewports } = options;
  const fullPage = checkIsFullPage(options);

  return {
    fullPage,
    argosCSS,
    viewports,
    options: options.stabilize,
  };
}

/**
 * Run before taking all screenshots.
 */
async function beforeAll(page: Page, options: ArgosScreenshotOptions) {
  const { disableHover = true } = options;

  const context = getStabilizationContext(options);

  await page.evaluate(
    (context) => ((window as any).__ARGOS__ as ArgosGlobal).beforeAll(context),
    context,
  );

  if (disableHover) {
    await page.mouse.move(0, 0);
  }

  return async () => {
    await page.evaluate(() =>
      ((window as any).__ARGOS__ as ArgosGlobal).afterAll(),
    );
  };
}

/**
 * Run before taking each screenshot.
 */
async function beforeEach(page: Page, options: ArgosScreenshotOptions) {
  const context = getStabilizationContext(options);

  await page.evaluate(
    (context) => ((window as any).__ARGOS__ as ArgosGlobal).beforeEach(context),
    context,
  );

  return async () => {
    await page.evaluate(() =>
      ((window as any).__ARGOS__ as ArgosGlobal).afterEach(),
    );
  };
}

/**
 * Apply an Argos helper in the page, to the elements matched by a selector or
 * to the element of a handle.
 */
function applyHelperInPage(elements: Element | Element[], helper: ArgosHelper) {
  ((window as any).__ARGOS__ as ArgosGlobal).applyHelper(
    [elements].flat(),
    helper,
  );
}

/**
 * Apply the `hide` and `remove` options until `afterEach` runs, as if the
 * matched elements had the `data-visual-test` helper attribute.
 */
async function applyHelpers(
  page: Page,
  options: Pick<ArgosScreenshotOptions, "hide" | "remove">,
) {
  const apply = (
    targets: (string | ElementHandle)[] = [],
    helper: ArgosHelper,
  ) =>
    targets.map((target) =>
      typeof target === "string"
        ? page.$$eval(target, applyHelperInPage, helper)
        : target.evaluate(applyHelperInPage, helper),
    );
  await Promise.all([
    ...apply(options.hide, "transparent"),
    ...apply(options.remove, "removed"),
  ]);
}

/**
 * Mask in the page the elements matched by a selector or the element of a
 * handle.
 */
function maskInPage(elements: Element | Element[], color: string) {
  ((window as any).__ARGOS__ as ArgosGlobal).mask([elements].flat(), color);
}

/**
 * Cover the `data-visual-test="blackout"` helper and the `mask` option with
 * boxes until `afterEach` runs, since Puppeteer has no native mask.
 */
async function applyMask(
  page: Page,
  {
    mask = [],
    maskColor = "#FF00FF",
  }: Pick<ArgosScreenshotOptions, "mask" | "maskColor">,
) {
  await Promise.all(
    ['[data-visual-test="blackout"]', ...mask].map((target) =>
      typeof target === "string"
        ? page.$$eval(target, maskInPage, maskColor)
        : target.evaluate(maskInPage, maskColor),
    ),
  );
}

/**
 * Take a screenshot of an element and the space around it, clamped to the
 * page.
 */
async function screenshotElementWithPadding(
  page: Page,
  handle: ElementHandle,
  padding: PaddingSides,
  options: ScreenshotOptions,
) {
  // Like an element screenshot: scroll the element into view if needed.
  if (!(await handle.isIntersectingViewport({ threshold: 1 }))) {
    await handle.scrollIntoView();
  }
  const [box, metrics] = await Promise.all([
    handle.boundingBox(),
    page.evaluate(() =>
      ((window as any).__ARGOS__ as ArgosGlobal).getDocumentMetrics(),
    ),
  ]);
  if (!box) {
    throw new Error(
      "Unable to take a screenshot with `padding`: the element is not visible.",
    );
  }

  // The bounding box is relative to the viewport, the clip to the document.
  await page.screenshot({
    ...options,
    fullPage: false,
    clip: getPaddedClip(
      { ...box, x: box.x + metrics.scrollX, y: box.y + metrics.scrollY },
      padding,
      { x: 0, y: 0, width: metrics.width, height: metrics.height },
    ),
  });
}

/**
 * Wait for the UI to be ready before taking the screenshot.
 */
async function waitForReadiness(page: Page, options: ArgosScreenshotOptions) {
  const context = getStabilizationContext(options);

  try {
    await page.waitForFunction(
      (context) => ((window as any).__ARGOS__ as ArgosGlobal).waitFor(context),
      undefined,
      context,
    );
  } catch (error) {
    const reasons = await page.evaluate(
      (context) =>
        ((window as any).__ARGOS__ as ArgosGlobal).getWaitFailureExplanations(
          context,
        ),
      context,
    );
    throw new Error(
      `
Failed to stabilize screenshot, found the following issues:
${reasons.map((reason) => `- ${reason}`).join("\n")}
    `.trim(),
      { cause: error },
    );
  }
}

/**
 * Stabilize the UI and takes a screenshot of the application under test.
 *
 * @example
 *    argosScreenshot(page, "my-screenshot")
 * @see https://argos-ci.com/docs/reference/puppeteer
 */
export async function argosScreenshot(
  /**
   * Puppeteer `page` object.
   */
  page: Page,
  /**
   * Name of the screenshot. Must be unique.
   */
  name: string,
  /**
   * Options for the screenshot.
   */
  options: ArgosScreenshotOptions = {},
) {
  const {
    element,
    padding,
    viewports,
    argosCSS: _argosCSS,
    baseName,
    hide,
    remove,
    mask,
    maskColor,
    ...puppeteerOptions
  } = options;

  const baseNames = normalizeBaseNames(baseName);
  const diff = getDiffOption(options);
  if (!page) {
    throw new Error("A Puppeteer `page` object is required.");
  }
  if (!name) {
    throw new Error("The `name` argument is required.");
  }
  const paddingSides = resolvePaddingOption({
    padding,
    element,
    clip: puppeteerOptions.clip,
  });

  const [originalViewport] = await Promise.all([
    getViewport(page),
    // Inject Argos script into the page
    injectArgos(page),
  ]);

  const afterAll = await beforeAll(page, options);
  const fullPage = checkIsFullPage(options);

  async function collectMetadata(
    baseNames: string[] | null,
  ): Promise<ScreenshotMetadata> {
    const [
      colorScheme,
      mediaType,
      locale,
      puppeteerVersion,
      argosPuppeteerVersion,
      { browserName, browserVersion },
    ] = await Promise.all([
      page.evaluate(() =>
        ((window as any).__ARGOS__ as ArgosGlobal).getColorScheme(),
      ),
      page.evaluate(() =>
        ((window as any).__ARGOS__ as ArgosGlobal).getMediaType(),
      ),
      page.evaluate(() =>
        ((window as any).__ARGOS__ as ArgosGlobal).getLocale(),
      ),
      getPuppeteerVersion(),
      getArgosPuppeteerVersion(),
      getBrowserInfo(page),
    ]);

    const viewport = getViewport(page);

    const metadata: ScreenshotMetadata = {
      url: page.url(),
      viewport: { width: viewport.width, height: viewport.height },
      colorScheme,
      mediaType,
      locale: options?.locale ?? locale,
      test: null,
      browser:
        browserName || browserVersion
          ? {
              name: browserName || "unknown",
              version: browserVersion || "unknown",
            }
          : undefined,
      automationLibrary: {
        name: "puppeteer",
        version: puppeteerVersion,
      },
      sdk: {
        name: "@argos-ci/puppeteer",
        version: argosPuppeteerVersion,
      },
    };

    metadata.transient = {};

    if (baseNames) {
      metadata.transient.baseName = baseNames;
    }

    if (options?.tag) {
      metadata.tags = Array.isArray(options.tag) ? options.tag : [options.tag];
    }

    if (options?.description) {
      metadata.description = options.description;
    }

    if (diff !== undefined) {
      metadata.transient.diff = diff;
    }

    return metadata;
  }

  async function stabilizeAndScreenshot(
    name: string,
    baseNames: string[] | null,
  ) {
    await waitForReadiness(page, options);
    await applyHelpers(page, { hide, remove });
    const afterEach = await beforeEach(page, options);
    await waitForReadiness(page, options);
    // Measured once the page is stable, so the boxes match the elements.
    await applyMask(page, { mask, maskColor });

    const [screenshotPath, metadata] = await Promise.all([
      getScreenshotPath(name),
      collectMetadata(baseNames),
    ]);

    await writeMetadata(screenshotPath, metadata);

    const screenshotOptions: ScreenshotOptions = {
      path: screenshotPath as ScreenshotOptions["path"],
      type: "png",
      fullPage,
      ...puppeteerOptions,
    };

    // If no element is specified, take a screenshot of the whole page
    if (element === undefined) {
      await page.screenshot(screenshotOptions);
    } else {
      const handle =
        typeof element === "string"
          ? await page.waitForSelector(element)
          : element;
      if (!handle) {
        throw new Error(`Unable to find element ${element}`);
      }
      try {
        if (paddingSides) {
          await screenshotElementWithPadding(
            page,
            handle,
            paddingSides,
            screenshotOptions,
          );
        } else {
          await handle.screenshot(screenshotOptions);
        }
      } finally {
        // Release the handle we resolved, not the one we were given.
        if (handle !== element) {
          await handle.dispose();
        }
      }
    }

    await afterEach();
  }

  // If no viewports are specified, take a single screenshot
  if (viewports) {
    // Take screenshots for each viewport
    for (const viewport of viewports) {
      const viewportSize = resolveViewport(viewport);
      await setViewportSize(page, viewportSize);
      // The viewport suffix is part of the name, so the baselines need it too.
      await stabilizeAndScreenshot(
        getScreenshotName(name, { viewportWidth: viewportSize.width }),
        baseNames?.map((baseName) =>
          getScreenshotName(baseName, { viewportWidth: viewportSize.width }),
        ) ?? null,
      );
    }
    // Restore the original viewport
    await setViewportSize(page, originalViewport);
  } else {
    await stabilizeAndScreenshot(name, baseNames);
  }

  await afterAll();
}
