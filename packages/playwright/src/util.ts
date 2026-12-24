import type {
  ElementHandle,
  Frame,
  Locator,
  Page,
  PageScreenshotOptions,
  TestInfo,
} from "@playwright/test";
import type { TestCase, TestResult } from "@playwright/test/reporter";
import { createRequire } from "node:module";
import {
  getLibraryMetadata,
  getMetadataOverrides,
  getTestMetadata,
} from "./metadata";
import {
  getGlobalScript,
  type ArgosGlobal,
  type ArgosHelper,
  type StabilizationContext,
  type ViewportSize,
} from "@argos-ci/browser";
import {
  getPaddedClip,
  getTestRunKey,
  intersectRects,
  nextCaptureIndex,
  resolveInDirectory,
  type PaddingSides,
  type Rect,
  type ScreenshotMetadata,
} from "@argos-ci/util";
import { dirname } from "node:path";
import { mkdir } from "node:fs/promises";
import type { ArgosAttachment } from "./attachment";

const require = createRequire(import.meta.url);

/**
 * Check if the project is using the Argos reporter.
 */
export function checkIsUsingArgosReporter(testInfo: TestInfo | null): boolean {
  if (!testInfo) {
    return false;
  }
  // Playwright rewrites every non-builtin reporter id to an absolute resolved
  // path (e.g. `…/node_modules/@argos-ci/playwright/dist/reporter.mjs`), so we
  // can't match against the `@argos-ci/playwright/reporter` import specifier.
  // Match the package directory instead, which is present in both the raw
  // specifier and the resolved path.
  let reporterPath: string | null = null;
  try {
    reporterPath = require.resolve("@argos-ci/playwright/reporter");
  } catch {
    // Ignore: the reporter entry point might not be resolvable in every setup.
  }
  return testInfo.config.reporter.some(
    (reporter) =>
      reporter[0].includes("@argos-ci/playwright") ||
      (reporterPath !== null && reporter[0] === reporterPath),
  );
}

export const PNG_EXTENSION = `.png`;
export const ARIA_EXTENSION = `.aria.yml`;
export const METADATA_EXTENSION = `.argos.json`;

/**
 * Maximum length for a screenshot name.
 */
const MAX_NAME_LENGTH = 255 - PNG_EXTENSION.length - METADATA_EXTENSION.length;

/**
 * Truncate a text to a length and add `...`
 */
function truncate(text: string, length: number) {
  if (text.length <= length) {
    return text;
  }
  return text.slice(0, length - 1) + "…";
}

/**
 * Get the automatic screenshot name.
 */
export function getAutomaticScreenshotName(test: TestCase, result: TestResult) {
  const name = test.titlePath().join(" ");
  let suffix = "";
  suffix += result.retry > 0 ? ` #${result.retry + 1}` : "";
  suffix +=
    result.status === "failed" || result.status === "timedOut"
      ? " (failed)"
      : "";
  const maxNameLength = MAX_NAME_LENGTH - suffix.length;

  // If name is too long, use the id instead to have unique names.
  if (name.length > maxNameLength) {
    return `${truncate(`${test.id} - ${test.title}`, maxNameLength)}${suffix}`;
  }

  // Else we use the basic name.
  return `${name}${suffix}`;
}

/**
 * Get test info from the Playwright test.
 */
export async function getTestInfo() {
  try {
    const { test } = await import("@playwright/test");
    return test.info();
  } catch {
    return null;
  }
}

/**
 * Take the next capture index for the running test, or `null` when the
 * screenshot isn't taken from a test — there is no sequence to record then.
 */
export function takeCaptureIndex(testInfo: TestInfo | null): number | null {
  // Another SDK drives Playwright and owns the test context (Vitest): it
  // counts on its side and hands us the result.
  const injected = getMetadataOverrides()?.captureIndex;
  if (injected != null) {
    return injected;
  }
  if (!testInfo) {
    return null;
  }
  return nextCaptureIndex(
    getTestRunKey({
      id: testInfo.testId,
      retry: testInfo.retry,
      repeat: testInfo.repeatEachIndex,
    }),
  );
}

/**
 * Check if the value is a Page.
 */
export function checkIsPage(value: unknown): value is Page {
  return Boolean(
    value &&
    typeof value === "object" &&
    "bringToFront" in value &&
    typeof value.bringToFront === "function",
  );
}

/**
 * Check if the value is an element handle.
 */
export function checkIsElementHandle(value: unknown): value is ElementHandle {
  return Boolean(
    value &&
    typeof value === "object" &&
    "asElement" in value &&
    typeof value.asElement === "function",
  );
}

/**
 * Check if the value is a Locator.
 */
export function checkIsLocator(value: unknown): value is Locator {
  return Boolean(
    value &&
    typeof value === "object" &&
    "elementHandle" in value &&
    typeof value.elementHandle === "function",
  );
}

/**
 * Check if the handler is a Frame.
 */
export function checkIsFrame(handler: Page | Frame): handler is Frame {
  return "parentFrame" in handler && typeof handler.parentFrame === "function";
}

/**
 * Get the frame an element lives in, or `null` for the main frame.
 */
async function getChildFrame(
  page: Page,
  handle: ElementHandle,
): Promise<Frame | null> {
  const frame = await handle.ownerFrame();
  return frame && frame !== page.mainFrame() ? frame : null;
}

/**
 * Get the page or frame a locator lives in.
 */
export async function getLocatorHandler(
  locator: Locator,
): Promise<Page | Frame> {
  const page = locator.page();
  const handle = await locator.elementHandle();
  try {
    return (await getChildFrame(page, handle)) ?? page;
  } finally {
    await handle.dispose();
  }
}

/**
 * Get the visible area of a frame, relative to the page viewport.
 * Nested frames are clipped by their parent frames.
 */
async function getFrameViewport(frame: Frame): Promise<Rect | null> {
  let viewport: Rect | null = null;
  for (
    let current: Frame | null = frame;
    current?.parentFrame();
    current = current.parentFrame()
  ) {
    const frameElement = await current.frameElement();
    try {
      const [box, metrics] = await Promise.all([
        frameElement.boundingBox(),
        frameElement.evaluate((node) => {
          const element = node as HTMLIFrameElement;
          return {
            clientLeft: element.clientLeft,
            clientTop: element.clientTop,
            clientWidth: element.clientWidth,
            clientHeight: element.clientHeight,
            offsetWidth: element.offsetWidth,
            offsetHeight: element.offsetHeight,
          };
        }),
      ]);
      if (!box) {
        return null;
      }
      // The box is transformed, the metrics are not: scale the metrics so the
      // frame border is excluded even on a scaled frame.
      const scaleX = metrics.offsetWidth ? box.width / metrics.offsetWidth : 1;
      const scaleY = metrics.offsetHeight
        ? box.height / metrics.offsetHeight
        : 1;
      const contentBox = {
        x: box.x + metrics.clientLeft * scaleX,
        y: box.y + metrics.clientTop * scaleY,
        width: metrics.clientWidth * scaleX,
        height: metrics.clientHeight * scaleY,
      };
      viewport = viewport ? intersectRects(viewport, contentBox) : contentBox;
    } finally {
      await frameElement.dispose();
    }
  }
  return viewport;
}

/**
 * Take a screenshot of an element and the space around it, clamped to the
 * page, or to the frame the element lives in.
 */
export async function screenshotElementWithPadding(args: {
  page: Page;
  element: Locator | ElementHandle;
  padding: PaddingSides;
  options: PageScreenshotOptions;
}) {
  const { page, element, padding, options } = args;
  const handle = checkIsElementHandle(element)
    ? element
    : await element.elementHandle({ timeout: options.timeout });
  try {
    // Like an element screenshot: wait for the element to be visible and
    // stable, then scroll it into view.
    await handle.scrollIntoViewIfNeeded({ timeout: options.timeout });
    const [box, viewport, frameViewport] = await Promise.all([
      handle.boundingBox(),
      page.evaluate(() => ({
        x: window.scrollX,
        y: window.scrollY,
        width: window.innerWidth,
        height: window.innerHeight,
      })),
      getChildFrame(page, handle).then(
        (frame) => frame && getFrameViewport(frame),
      ),
    ]);
    if (!box) {
      throw new Error(
        "Unable to take a screenshot with `padding`: the element is not visible.",
      );
    }

    // Boxes are relative to the viewport, the clip is computed in the
    // document like an element screenshot does.
    const toDocument = (rect: Rect): Rect => ({
      ...rect,
      x: rect.x + viewport.x,
      y: rect.y + viewport.y,
    });
    const clip = getPaddedClip(
      toDocument(box),
      padding,
      // Full page screenshots are clamped to the page by Playwright.
      frameViewport
        ? toDocument(frameViewport)
        : { x: 0, y: 0, width: Infinity, height: Infinity },
    );

    // Like an element screenshot, only capture beyond the viewport when the
    // area doesn't fit in it, which is much slower on long pages.
    const fitsViewport =
      clip.x >= viewport.x &&
      clip.y >= viewport.y &&
      clip.x + clip.width <= viewport.x + viewport.width &&
      clip.y + clip.height <= viewport.y + viewport.height;
    return await page.screenshot({
      ...options,
      fullPage: !fitsViewport,
      clip: fitsViewport
        ? { ...clip, x: clip.x - viewport.x, y: clip.y - viewport.y }
        : clip,
    });
  } finally {
    if (handle !== element) {
      await handle.dispose();
    }
  }
}

/**
 * Get the Playwright `Page` from the handler.
 * If the handler is a Frame, it returns the parent page.
 * Otherwise, it returns the handler itself.
 */
export function getPage(handler: Page | Frame): Page {
  if (checkIsFrame(handler)) {
    return handler.page();
  }
  return handler;
}

/**
 * Get the viewport size.
 */
export async function getViewportSize(page: Page): Promise<ViewportSize> {
  const viewportSize = page.viewportSize();
  if (viewportSize) {
    return viewportSize;
  }
  // No emulated viewport (Electron windows, `viewport: null`): the page is
  // sized by its window.
  return page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
}

/**
 * Get the browser running the page, or `undefined` if it can't be identified.
 */
export async function getBrowserMetadata(
  page: Page,
): Promise<ScreenshotMetadata["browser"]> {
  const browser = page.context().browser();
  if (browser) {
    return { name: browser.browserType().name(), version: browser.version() };
  }
  // Electron contexts have no browser, but Electron adds its version to the
  // default user agent. An app that overrides it stays unidentified.
  const userAgent = await page.evaluate(() => navigator.userAgent);
  const electronVersion = userAgent.match(/\bElectron\/(\S+)/)?.[1];
  return electronVersion
    ? { name: "electron", version: electronVersion }
    : undefined;
}

type SnapshotNames = {
  name: string;
  /**
   * Names to compare against, in priority order, or `null` to compare against
   * `name` itself.
   */
  baseNames: string[] | null;
};

/**
 * Sets the viewport size and waits for the visual viewport to match the specified dimensions.
 * @returns A promise that resolves when the viewport size has been successfully set and matched.
 */
export async function setViewportSize(page: Page, viewportSize: ViewportSize) {
  await page.setViewportSize(viewportSize);
  await page.waitForFunction(
    ({ width, height }) =>
      window.innerWidth === width && window.innerHeight === height,
    { width: viewportSize.width, height: viewportSize.height },
  );
}

/**
 * Get the snapshot names based on the test info.
 */
export function getSnapshotNames(
  name: string,
  testInfo: TestInfo | null,
  baseNames?: string[] | null,
): SnapshotNames {
  // The project name is empty when no `projects` are configured in the
  // Playwright config. In that case we must not prefix the name, otherwise it
  // becomes an absolute path (e.g. `/my-screenshot`) and `path.resolve(root,
  // name)` resolves it to the filesystem root.
  const prefix = testInfo?.project.name ? `${testInfo.project.name}/` : "";
  const prefixedName = `${prefix}${name}`;
  // User-provided names live in the same namespace as the snapshot name, so
  // they get the same project prefix.
  const prefixedBaseNames =
    baseNames && baseNames.length > 0
      ? baseNames.map((baseName) => `${prefix}${baseName}`)
      : null;

  if (testInfo && testInfo.repeatEachIndex > 0) {
    return {
      name: `${prefixedName} repeat-${testInfo.repeatEachIndex}`,
      // A repeat has no baseline of its own, so it compares against the
      // non-repeated snapshot — unless the user named its baselines.
      baseNames: prefixedBaseNames ?? [prefixedName],
    };
  }

  return { name: prefixedName, baseNames: prefixedBaseNames };
}

/**
 * Inject Argos script into the document.
 */
async function injectArgos(handler: Page | Frame) {
  const injected = await handler.evaluate(
    () => typeof (window as any).__ARGOS__ !== "undefined",
  );
  if (!injected) {
    await handler.addScriptTag({ content: getGlobalScript() });
  }
}

/**
 * Prepare Argos screenshot by injecting the SDK and creating the root directory.
 */
export async function prepare(args: {
  handler: Page | Frame;
  useArgosReporter: boolean;
  root: string;
}) {
  const { handler, useArgosReporter, root } = args;
  await Promise.all([
    // Create the screenshot folder if it doesn't exist
    useArgosReporter ? null : mkdir(root, { recursive: true }),
    // Inject Argos script into the page
    injectArgos(handler),
  ]);
}

type ScreenshotMetadataWithTransient = ScreenshotMetadata & {
  transient: NonNullable<ScreenshotMetadata["transient"]>;
};

/**
 * Get metadata and path.
 */
export async function getPathAndMetadata(args: {
  handler: Page | Frame;
  testInfo: TestInfo | null;
  names: SnapshotNames;
  extension: string;
  root: string;
  useArgosReporter: boolean;
  /** Position of the screenshot in its test, see {@link takeCaptureIndex}. */
  captureIndex?: number | null;
}): Promise<{
  metadata: ScreenshotMetadataWithTransient;
  path: string;
}> {
  const {
    handler,
    testInfo,
    names,
    extension,
    root,
    useArgosReporter,
    captureIndex,
  } = args;
  const overrides = getMetadataOverrides();

  const path =
    useArgosReporter && testInfo
      ? testInfo.outputPath("argos", `${names.name}${extension}`)
      : resolveInDirectory(root, `${names.name}${extension}`);

  const dir = dirname(path);

  const [
    colorScheme,
    mediaType,
    locale,
    libMetadata,
    testMetadata,
    viewportSize,
    browser,
  ] = await Promise.all([
    handler.evaluate(() =>
      ((window as any).__ARGOS__ as ArgosGlobal).getColorScheme(),
    ),
    handler.evaluate(() =>
      ((window as any).__ARGOS__ as ArgosGlobal).getMediaType(),
    ),
    handler.evaluate(() =>
      ((window as any).__ARGOS__ as ArgosGlobal).getLocale(),
    ),
    getLibraryMetadata(),
    getTestMetadata(testInfo),
    checkIsFrame(handler) ? null : getViewportSize(handler),
    getBrowserMetadata(getPage(handler)),
    dir !== root ? mkdir(dir, { recursive: true }) : null,
  ]);

  const url = overrides?.url ?? handler.url();

  const metadata: ScreenshotMetadata = {
    url,
    colorScheme,
    mediaType,
    locale,
    test: testMetadata,
    story: overrides?.story,
    browser,
    ...libMetadata,
  };

  const viewport = viewportSize ?? getMetadataOverrides()?.viewport;

  if (viewport) {
    metadata.viewport = viewport;
  }

  if (captureIndex != null) {
    metadata.capture = { index: captureIndex };
  }

  metadata.transient = {};

  if (names.baseNames) {
    metadata.transient.baseName = names.baseNames.map(
      (baseName) => `${baseName}${extension}`,
    );
  }

  return {
    metadata: metadata as ScreenshotMetadataWithTransient,
    path,
  };
}

/**
 * Convert a screenshot to a snapshot path
 */
export function screenshotToSnapshotPath(value: string) {
  return value.replace(/\.png$/, ARIA_EXTENSION);
}

/**
 * Run before taking all screenshots.
 */
export async function beforeAll(
  handler: Page | Frame,
  context: StabilizationContext,
  options?: {
    disableHover?: boolean;
  },
) {
  await handler.evaluate(
    (context) => ((window as any).__ARGOS__ as ArgosGlobal).beforeAll(context),
    context,
  );
  if (options?.disableHover) {
    await getPage(handler).mouse.move(0, 0);
  }
  return async () => {
    await handler.evaluate(() =>
      ((window as any).__ARGOS__ as ArgosGlobal).afterAll(),
    );
  };
}

/**
 * Run before taking each screenshot.
 */
export async function beforeEach(
  handler: Page | Frame,
  context: StabilizationContext,
) {
  await handler.evaluate(
    (context) => ((window as any).__ARGOS__ as ArgosGlobal).beforeEach(context),
    context,
  );
  return async () => {
    await handler.evaluate(() =>
      ((window as any).__ARGOS__ as ArgosGlobal).afterEach(),
    );
  };
}

/**
 * Get the `Locator` of a string selector, or the `Locator` itself.
 */
export function toLocator(handler: Page | Frame, target: string | Locator) {
  return typeof target === "string" ? handler.locator(target) : target;
}

/**
 * Apply the `hide` and `remove` options until `afterEach` runs, as if the
 * matched elements had the `data-visual-test` helper attribute.
 */
export async function applyHelpers(
  handler: Page | Frame,
  options: {
    hide?: (string | Locator)[];
    remove?: (string | Locator)[];
  },
) {
  const apply = (targets: (string | Locator)[] = [], helper: ArgosHelper) =>
    targets.map((target) =>
      toLocator(handler, target).evaluateAll(
        (elements, helper) =>
          ((window as any).__ARGOS__ as ArgosGlobal).applyHelper(
            elements,
            helper,
          ),
        helper,
      ),
    );
  await Promise.all([
    ...apply(options.hide, "transparent"),
    ...apply(options.remove, "removed"),
  ]);
}

/**
 * Increase the timeout for the test x3.
 * Returns a function to reset the timeout.
 */
async function increaseTimeout() {
  const testInfo = await getTestInfo();
  if (testInfo) {
    const { timeout } = testInfo;
    // Like in "slow" mode but we don't use it because we want to
    // be able to reset it.
    testInfo.setTimeout(timeout * 3);
    return {
      value: timeout,
      reset: () => {
        testInfo.setTimeout(timeout);
      },
    };
  }
  return null;
}

/**
 * Wait for the UI to be ready before taking the screenshot.
 */
export async function waitForReadiness(
  handler: Page | Frame,
  context: StabilizationContext,
) {
  // We increase the timeout, so we will be able to get reasons
  // if the stabilization fails.
  const timeout = await increaseTimeout();

  try {
    await handler.waitForFunction(
      (context) => {
        const argos = (window as any).__ARGOS__ as ArgosGlobal;
        return argos.waitFor(context);
      },
      context,
      timeout ? { timeout: timeout.value } : undefined,
    );
    timeout?.reset();
  } catch (error) {
    const reasons = await handler.evaluate(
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
 * Attach attachments to test info if necessary.
 */
export async function attachAttachments(args: {
  attachments: ArgosAttachment[];
  useArgosReporter: boolean;
  testInfo: TestInfo | null;
}) {
  const { attachments, useArgosReporter, testInfo } = args;
  if (useArgosReporter && testInfo) {
    await Promise.all(
      attachments.map((attachment) =>
        testInfo.attach(attachment.name, {
          path: attachment.path,
          contentType: attachment.contentType,
        }),
      ),
    );
  }
}
