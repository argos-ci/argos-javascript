import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { readFile, stat } from "node:fs/promises";
import { argosScreenshot } from "./dist/index.mjs";
import { argosScreenshot as typedArgosScreenshot } from "./src";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { argosScreenshot as argosScreenshotCjs } from "./dist/index.cjs";
import { argosAriaSnapshot } from "./dist/index.mjs";
import { readMetadata, type DiffConfig } from "@argos-ci/util";

test.describe.configure({ mode: "serial" });
const screenshotFolder = "screenshots";

export async function checkExists(path: string) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function expectSnapshotToExists(
  screenshotName: string,
  type: "screenshot" | "aria" = "screenshot",
) {
  const info = await test.info();
  // If we are using the Argos reporter, screenshots are not saved locally
  if (info.config.reporter.some((rep) => rep[0].includes("argos"))) {
    return;
  }
  const extension = { screenshot: "png", aria: ".aria.yml" }[type];
  const filepath = fileURLToPath(
    new URL(
      `${screenshotFolder}/${screenshotName}.${extension}`,
      import.meta.url,
    ).href,
  );
  const exists = await checkExists(filepath);
  expect(exists).toBe(true);
}

/**
 * Resolve the URL of a fixture. Each test uses a focused fixture that contains
 * only the markup it needs, so tests stay isolated from one another.
 */
function fixture(name: string) {
  return new URL(`fixtures/${name}`, import.meta.url).href;
}

/**
 * Read the color of some pixels of a PNG, decoded by the browser.
 */
async function getPixels(
  page: Page,
  path: string,
  points: { x: number; y: number }[],
) {
  const data = await readFile(path, "base64");
  return page.evaluate(
    async ({ data, points }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      return points.map(({ x, y }) => {
        const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
        return { r, g, b };
      });
    },
    { data, points },
  );
}

/**
 * Read the size of a screenshot from its PNG header, and the color of some of
 * its pixels.
 */
async function readScreenshot(
  page: Page,
  path: string,
  points: { x: number; y: number }[] = [],
) {
  const data = await readFile(path);
  return {
    width: data.readUInt32BE(16),
    height: data.readUInt32BE(20),
    pixels: await getPixels(page, path, points),
  };
}

const WHITE = { r: 255, g: 255, b: 255 };
const MASK = { r: 255, g: 0, b: 255 };
const BLACK = { r: 0, g: 0, b: 0 };
const RED = { r: 255, g: 0, b: 0 };
const GREEN = { r: 0, g: 128, b: 0 };
const BLUE = { r: 0, g: 0, b: 255 };
const YELLOW = { r: 255, g: 255, b: 0 };

/**
 * Delay Google Font loading so the `waitForFonts` stabilizer is exercised.
 */
async function delayFonts(context: BrowserContext) {
  await context.route(/fonts\.gstatic\.com/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
}

test.describe("#argosScreenshot", () => {
  test.describe("API", () => {
    test("throws without page", async () => {
      let error: any;
      try {
        // @ts-expect-error - We want to test the error
        await typedArgosScreenshot();
      } catch (e: any) {
        error = e;
      }
      expect(error.message).toBe("A Playwright `handler` object is required.");
    });

    test("throws without name", async ({ page }) => {
      let error: any;
      try {
        // @ts-expect-error - We want to test the error
        await typedArgosScreenshot(page);
      } catch (e: any) {
        error = e;
      }
      expect(error.message).toBe("The `name` argument is required.");
    });
  });

  test.describe("without any option", () => {
    test.beforeEach(async ({ page, context }) => {
      await delayFonts(context);
      await page.goto(fixture("loader.html"));
    });

    test("takes a screenshot", async ({ page }) => {
      // Test hovering stabilization
      await page.getByTestId("hoverable").hover();

      await argosScreenshot(page, "default");
      await expectSnapshotToExists("default");

      // Check that the loader is not visible
      // because we should wait for it to disappear in `argosScreenshot`
      const loaderContainer = await page.$eval(
        "#loader-container",
        (div) => div.innerHTML,
      );
      expect(loaderContainer.trim()).toBe("");
    });
  });

  test.describe(
    "with annotations",
    {
      annotation: {
        type: "info",
        description: "This is an annotation",
      },
    },
    () => {
      test("takes a screenshot", async ({ page }) => {
        await page.goto(fixture("basic.html"));
        await argosScreenshot(page, "with-annotation");
      });
    },
  );

  test.describe("with cjs version", () => {
    test("takes a screenshot", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await argosScreenshotCjs(page, "basic-cjs");
      await expectSnapshotToExists("basic-cjs");
    });
  });

  test.describe("with `fullPage` set to false", () => {
    test("does not take a screenshot of full page", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await page.evaluate(() => window.scrollTo(0, 0));
      await argosScreenshot(page, "partial-page", { fullPage: false });
      await expectSnapshotToExists("partial-page");
    });
  });

  test.describe("with `disabledHover` set to false", () => {
    test("it does not disable hover", async ({ page }) => {
      await page.goto(fixture("hover.html"));
      // Test hovering stabilization
      await page.getByTestId("hoverable").hover();
      await argosScreenshot(page, "with-hover", {
        fullPage: false,
        disableHover: false,
      });
    });
  });

  test.describe("screenshot element", () => {
    test("takes a screenshot of an element", async ({ page }) => {
      await page.goto(fixture("element.html"));
      await argosScreenshot(page, "red-square", { element: ".red-square" });
    });
  });

  test.describe("with `padding`", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(fixture("padding.html"));
    });

    test("captures the space around the element", async ({ page }) => {
      const [screenshot] = await argosScreenshot(page, "padding", {
        element: "#shadowed",
        padding: 10,
      });
      // The shadow overflowing the element box is captured.
      expect(
        await readScreenshot(page, screenshot!.path, [
          { x: 2, y: 2 },
          { x: 60, y: 60 },
        ]),
      ).toEqual({ width: 120, height: 120, pixels: [BLUE, RED] });
    });

    test("captures an element below the fold", async ({ page }) => {
      const [screenshot] = await argosScreenshot(page, "padding-below", {
        element: "#below",
        padding: 10,
      });
      expect(
        await readScreenshot(page, screenshot!.path, [
          { x: 2, y: 2 },
          { x: 60, y: 60 },
          { x: 117, y: 117 },
        ]),
      ).toEqual({ width: 120, height: 120, pixels: [BLUE, RED, BLUE] });
    });

    test("captures an area larger than the viewport", async ({ page }) => {
      const [screenshot] = await argosScreenshot(page, "padding-large", {
        element: "#below",
        padding: 400,
      });
      // Clamped to the left of the page, so the element is 50px from the edge.
      expect(
        await readScreenshot(page, screenshot!.path, [
          { x: 45, y: 395 },
          { x: 100, y: 450 },
        ]),
      ).toEqual({ width: 550, height: 900, pixels: [BLUE, RED] });
    });

    test("follows the CSS shorthand", async ({ page }) => {
      const [screenshot] = await argosScreenshot(page, "padding-shorthand", {
        element: page.locator("#shadowed"),
        padding: [10, 20],
      });
      expect(
        await readScreenshot(page, screenshot!.path, [
          { x: 5, y: 60 },
          { x: 15, y: 60 },
        ]),
      ).toEqual({ width: 140, height: 120, pixels: [WHITE, BLUE] });
    });

    test("clamps to the page", async ({ page }) => {
      const [screenshot] = await argosScreenshot(page, "padding-corner", {
        element: "#corner",
        padding: 20,
      });
      expect(
        await readScreenshot(page, screenshot!.path, [
          { x: 50, y: 50 },
          { x: 110, y: 110 },
        ]),
      ).toEqual({ width: 120, height: 120, pixels: [GREEN, WHITE] });
    });

    test("clamps to the frame", async ({ page }) => {
      const frame = page.frame({ name: "child" })!;
      const [screenshot] = await argosScreenshot(frame, "padding-frame", {
        element: "#framed",
        padding: 20,
      });
      // The frame border and the page around it are not captured.
      expect(
        await readScreenshot(page, screenshot!.path, [
          { x: 10, y: 10 },
          { x: 60, y: 60 },
        ]),
      ).toEqual({ width: 70, height: 70, pixels: [RED, YELLOW] });
    });

    test("clamps to the frame of the element", async ({ page }) => {
      const [screenshot] = await argosScreenshot(page, "padding-frame-page", {
        element: page.frameLocator("iframe").locator("#framed"),
        padding: 20,
      });
      expect(await readScreenshot(page, screenshot!.path)).toMatchObject({
        width: 70,
        height: 70,
      });
    });

    test("throws without `element`", async ({ page }) => {
      await expect(
        argosScreenshot(page, "padding-no-element", { padding: 10 }),
      ).rejects.toThrow("The `padding` option requires the `element` option.");
    });

    test("throws with an invalid padding", async ({ page }) => {
      await expect(
        argosScreenshot(page, "padding-invalid", {
          element: "#shadowed",
          padding: -1,
        }),
      ).rejects.toThrow(
        "The `padding` option must be a non-negative number or an array of 1 to 4 non-negative numbers.",
      );
    });

    test("throws with `clip`", async ({ page }) => {
      await expect(
        argosScreenshot(page, "padding-clip", {
          element: "#shadowed",
          padding: 10,
          clip: { x: 0, y: 0, width: 10, height: 10 },
        }),
      ).rejects.toThrow("The `padding` option can't be used with `clip`.");
    });
  });

  test.describe("with a `Locator` as handler", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(fixture("padding.html"));
    });

    test("takes a screenshot of the element", async ({ page }) => {
      const [screenshot] = await argosScreenshot(
        page.locator("#shadowed"),
        "locator-handler",
      );
      expect(
        await readScreenshot(page, screenshot!.path, [{ x: 2, y: 2 }]),
      ).toEqual({ width: 100, height: 100, pixels: [RED] });
    });

    test("stabilizes the frame of a locator in a frame", async ({ page }) => {
      const [screenshot] = await argosScreenshot(
        page.frameLocator("iframe").locator("#framed"),
        "locator-handler-frame",
      );
      // The metadata comes from the frame, so the frame is the handler.
      const metadata = await readMetadata(screenshot!.path);
      expect(metadata?.url).toBe("about:srcdoc");
    });

    test("throws with `element`", async ({ page }) => {
      await expect(
        argosScreenshot(page.locator("#corner"), "locator-handler-element", {
          element: "#shadowed",
        }),
      ).rejects.toThrow(
        "The `element` option can't be used when the handler is a `Locator`. Pass the page instead.",
      );
    });
  });

  test.describe("with `hide`, `remove` and `mask`", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(fixture("helpers.html"));
    });

    test("hides, removes and masks elements", async ({ page }) => {
      const [screenshot] = await argosScreenshot(page, "helpers", {
        fullPage: false,
        hide: ["#hidden", ".does-not-exist"],
        remove: [page.locator("#removed")],
        mask: ["#masked", page.locator(".does-not-exist")],
      });

      // Each row is 50px high: `#removed` no longer takes space, so the rows
      // below it move up.
      const pixels = await getPixels(page, screenshot!.path, [
        // `#hidden` keeps its space but is transparent.
        { x: 10, y: 25 },
        // `#masked`, masked by the `mask` option.
        { x: 10, y: 75 },
        // `#blackout`, still masked by its `data-visual-test` attribute.
        { x: 10, y: 125 },
        // `#last`.
        { x: 10, y: 175 },
      ]);
      expect(pixels).toEqual([WHITE, MASK, MASK, BLACK]);

      // The page is restored after the screenshot.
      await expect(page.locator("#hidden")).not.toHaveAttribute(
        "data-visual-test",
      );
      await expect(page.locator("#removed")).not.toHaveAttribute(
        "data-visual-test",
      );
    });

    test("restores the original helper attribute", async ({ page }) => {
      const [screenshot] = await argosScreenshot(page, "helpers-restore", {
        fullPage: false,
        hide: ["#blackout", "#last"],
        // Removing wins over hiding.
        remove: ["#last"],
      });

      const pixels = await getPixels(page, screenshot!.path, [
        // `#blackout` is hidden instead of masked.
        { x: 10, y: 175 },
        // `#last` is removed.
        { x: 10, y: 225 },
      ]);
      expect(pixels).toEqual([WHITE, WHITE]);

      await expect(page.locator("#blackout")).toHaveAttribute(
        "data-visual-test",
        "blackout",
      );
      await expect(page.locator("#last")).not.toHaveAttribute(
        "data-visual-test",
      );
    });
  });

  test.describe("viewports", () => {
    test("takes screenshots on different viewports", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await argosScreenshot(page, "viewport", {
        viewports: [
          "iphone-4",
          "macbook-15",
          {
            preset: "ipad-2",
            orientation: "landscape",
          },
          { width: 800, height: 600 },
        ],
      });

      await Promise.all([
        expectSnapshotToExists("viewport vw-320"),
        expectSnapshotToExists("viewport vw-800"),
        expectSnapshotToExists("viewport vw-1024"),
        expectSnapshotToExists("viewport vw-1440"),
      ]);
    });
  });

  test.describe("without a viewport", () => {
    // Like an Electron window: the page is sized by its window. The device
    // preset of the project sets a `deviceScaleFactor`, which requires a
    // viewport, so the context is created by hand.
    let context: BrowserContext;
    let page: Page;

    test.beforeEach(async ({ browser }) => {
      context = await browser.newContext({
        viewport: null,
        deviceScaleFactor: undefined,
      });
      page = await context.newPage();
      await page.goto(fixture("basic.html"));
    });

    test.afterEach(async () => {
      await context.close();
    });

    test("reads the viewport from the window", async () => {
      const attachments = await argosScreenshot(page, "without-viewport", {
        fullPage: false,
      });
      await expectSnapshotToExists("without-viewport");

      const screenshot = attachments.find(
        (attachment) => attachment.contentType === "image/png",
      );
      const metadata = await readMetadata(screenshot!.path);
      expect(metadata?.viewport).toEqual(
        await page.evaluate(() => ({
          width: window.innerWidth,
          height: window.innerHeight,
        })),
      );
    });

    test("does not support the viewports option", async () => {
      await expect(
        argosScreenshot(page, "without-viewport-viewports", {
          viewports: ["iphone-4"],
        }),
      ).rejects.toThrow(
        "viewports option is not supported on a page without a viewport, such as an Electron window",
      );
    });
  });

  test.describe("with `waitForBackgroundImages`", () => {
    // A 1x1 transparent PNG, served by the route below.
    const PNG = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64",
    );

    test("waits for background images to load before screenshotting", async ({
      page,
      context,
    }) => {
      await delayFonts(context);

      // Gate the background image request so we control exactly when it loads.
      let releaseImage = () => {};
      const imageGate = new Promise<void>((resolve) => {
        releaseImage = resolve;
      });
      let imageRequested = () => {};
      const imageRequestedPromise = new Promise<void>((resolve) => {
        imageRequested = resolve;
      });

      await context.route(/slow-background\.png/, async (route) => {
        imageRequested();
        await imageGate;
        await route.fulfill({
          status: 200,
          contentType: "image/png",
          body: PNG,
        });
      });

      // `domcontentloaded` so navigation doesn't wait for the gated image.
      await page.goto(fixture("background-image.html"), {
        waitUntil: "domcontentloaded",
      });

      let resolved = false;
      const screenshotPromise = argosScreenshot(page, "background-images", {
        fullPage: false,
        stabilize: { waitForBackgroundImages: true },
      })
        .then(() => {
          resolved = true;
        })
        .catch(() => {
          // Swallow so a failure surfaces through the assertions below.
        });

      // The plugin must have triggered the background image request…
      await imageRequestedPromise;
      // …and stabilization must still be blocked on it (well past the other
      // stabilizers: the 1000ms loader and the 500ms delayed fonts).
      await page.waitForTimeout(2000);
      expect(resolved).toBe(false);

      // Once the image loads, stabilization completes.
      releaseImage();
      await screenshotPromise;
      expect(resolved).toBe(true);
    });

    test("does not wait for background images by default", async ({
      page,
      context,
    }) => {
      await delayFonts(context);

      // Gate the image and never release it: default stabilization must still
      // complete, proving it does not block on background images.
      let releaseImage = () => {};
      const imageGate = new Promise<void>((resolve) => {
        releaseImage = resolve;
      });
      await context.route(/slow-background\.png/, async (route) => {
        await imageGate;
        await route.fulfill({
          status: 200,
          contentType: "image/png",
          body: PNG,
        });
      });

      await page.goto(fixture("background-image.html"), {
        waitUntil: "domcontentloaded",
      });

      // `#background-image` is not flagged with `data-visual-test-wait-bg-img`,
      // so the default scan ignores it and stabilization resolves even though
      // the image is stuck.
      await argosScreenshot(page, "background-images-disabled", {
        fullPage: false,
      });

      // Release the still-pending request to avoid leaking it.
      releaseImage();
    });

    test("waits for flagged background images by default", async ({
      page,
      context,
    }) => {
      await delayFonts(context);

      // Gate the flagged element's background image so we control when it loads.
      let releaseImage = () => {};
      const imageGate = new Promise<void>((resolve) => {
        releaseImage = resolve;
      });
      let imageRequested = () => {};
      const imageRequestedPromise = new Promise<void>((resolve) => {
        imageRequested = resolve;
      });

      await context.route(/flagged-background\.png/, async (route) => {
        imageRequested();
        await imageGate;
        await route.fulfill({
          status: 200,
          contentType: "image/png",
          body: PNG,
        });
      });

      await page.goto(fixture("background-image.html"), {
        waitUntil: "domcontentloaded",
      });

      let resolved = false;
      // No `waitForBackgroundImages` option: the attribute alone opts the
      // element in.
      const screenshotPromise = argosScreenshot(
        page,
        "background-images-flagged",
        {
          fullPage: false,
        },
      )
        .then(() => {
          resolved = true;
        })
        .catch(() => {
          // Swallow so a failure surfaces through the assertions below.
        });

      // The plugin must have triggered the flagged image request…
      await imageRequestedPromise;
      // …and stabilization must still be blocked on it (well past the other
      // stabilizers: the 1000ms loader and the 500ms delayed fonts).
      await page.waitForTimeout(2000);
      expect(resolved).toBe(false);

      // Once the image loads, stabilization completes.
      releaseImage();
      await screenshotPromise;
      expect(resolved).toBe(true);
    });
  });

  test.describe("with `pauseGifs`", () => {
    // The 2-frame animated GIF (frame 0 red, frame 1 lime) from the fixture,
    // served from an extension-less URL so only `data-image-type="gif"` can
    // flag it.
    const GIF = Buffer.from(
      "R0lGODlhZABkAPAAAP8AAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQAFAAAACwAAAAAZABkAAACc4SPqcvtD6OctNqLs968+w+G4kiW5omm6sq27gvH8kzX9o3n+s73/g8MCofEovGITCqXzKbzCY1Kp9Sq9YrNarfcrvcLDovH5LL5jE6r1+y2+w2Py+f0uv2Oz+v3/L7/DxgoOEhYaHiImKi4yNjo+AhpWAAAIfkEABQAAAAsAAAAAGQAZACAAP8AAAAAAnOEj6nL7Q+jnLTai7PevPsPhuJIluaJpurKtu4Lx/JM1/aN5/rO9/4PDAqHxKLxiEwql8ym8wmNSqfUqvWKzWq33K73Cw6Lx+Sy+YxOq9fstvsNj8vn9Lr9js/r9/y+/w8YKDhIWGh4iJiouMjY6PgIaVgAADs=",
      "base64",
    );

    test.beforeEach(async ({ page, context }) => {
      await context.route(/masked-gif-endpoint/, (route) =>
        route.fulfill({ status: 200, contentType: "image/gif", body: GIF }),
      );
      await page.goto(fixture("gif.html"));
    });

    test("pauses animated GIFs on their first frame", async ({ page }) => {
      const gif = page.locator("#gif");

      // The fixture ships a 2-frame animated GIF (frame 0 red, frame 1 lime).
      const originalSrc = await gif.getAttribute("src");
      expect(originalSrc).toMatch(/^data:image\/gif/);

      // Inject the Argos global (as `argosScreenshot` does) so we can drive the
      // stabilization phases directly and observe the paused state — the normal
      // screenshot flow restores it immediately after capturing.
      await argosScreenshot(page, "with-gif", { fullPage: false });

      // Run the stabilization `beforeEach` phase, which pauses the GIF, then
      // wait until every GIF has finished being frozen.
      await page.evaluate(() => (window as any).__ARGOS__.beforeEach({}));
      await page.waitForFunction(() => (window as any).__ARGOS__.waitFor({}));
      await page.waitForFunction(() => {
        const img = document.getElementById("gif") as HTMLImageElement;
        return (
          img.src.startsWith("data:image/png") &&
          img.complete &&
          img.naturalWidth > 0
        );
      });

      // The animated GIF is now a static PNG snapshot.
      const frozenSrc = await gif.getAttribute("src");
      expect(frozenSrc).toMatch(/^data:image\/png/);

      // …and it is frozen on the first frame, which is red.
      const pixel = await gif.evaluate((img: HTMLImageElement) => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const {
          data: [r, g, b],
        } = ctx.getImageData(
          Math.floor(canvas.width / 2),
          Math.floor(canvas.height / 2),
          1,
          1,
        );
        return { r, g, b };
      });
      expect(pixel).toEqual({ r: 255, g: 0, b: 0 });

      // Cleanup restores the original animated GIF.
      await page.evaluate(() => (window as any).__ARGOS__.afterEach());
      expect(await gif.getAttribute("src")).toBe(originalSrc);
    });

    test('pauses GIFs flagged with `data-image-type="gif"`', async ({
      page,
    }) => {
      const gif = page.locator("#masked-gif");

      // The URL has no `.gif` extension, so only the attribute can flag it.
      expect(await gif.getAttribute("src")).toBe("masked-gif-endpoint");

      await argosScreenshot(page, "with-masked-gif", { fullPage: false });

      await page.evaluate(() => (window as any).__ARGOS__.beforeEach({}));
      await page.waitForFunction(() => (window as any).__ARGOS__.waitFor({}));
      await page.waitForFunction(() => {
        const img = document.getElementById("masked-gif") as HTMLImageElement;
        return img.src.startsWith("data:image/png") && img.complete;
      });

      // The animated GIF is now a static PNG snapshot, frozen on the red frame.
      expect(await gif.getAttribute("src")).toMatch(/^data:image\/png/);

      // Cleanup restores the original GIF (as a resolved absolute URL).
      await page.evaluate(() => (window as any).__ARGOS__.afterEach());
      expect(await gif.getAttribute("src")).toMatch(/masked-gif-endpoint$/);
    });

    test("does not pause GIFs when disabled", async ({ page }) => {
      await argosScreenshot(page, "with-gif-disabled", { fullPage: false });

      await page.evaluate(() =>
        (window as any).__ARGOS__.beforeEach({ options: { pauseGifs: false } }),
      );
      await page.waitForFunction(() =>
        (window as any).__ARGOS__.waitFor({ options: { pauseGifs: false } }),
      );

      // The GIF is left untouched (still an animated GIF).
      const src = await page.locator("#gif").getAttribute("src");
      expect(src).toMatch(/^data:image\/gif/);

      await page.evaluate(() => (window as any).__ARGOS__.afterEach());
    });
  });

  test.describe("with `pauseSvgAnimations`", () => {
    /**
     * For each animated square of the fixture: whether the clock of its
     * nearest `<svg>` is paused, where that clock stands, and the square's `x`.
     */
    function readAnimations(page: Page) {
      return page.evaluate(() => {
        const read = (id: string) => {
          const rect = document.getElementById(id) as unknown as SVGRectElement;
          const svg = rect.ownerSVGElement!;
          return {
            paused: svg.animationsPaused(),
            time: svg.getCurrentTime(),
            x: rect.x.animVal.value,
          };
        };
        return {
          endless: read("endless"),
          nestedEndless: read("nested-endless"),
          finite: read("finite"),
        };
      });
    }

    test.beforeEach(async ({ page }) => {
      await page.goto(fixture("svg-animation.html"));
      // Let the loops move off their first frame, and the finite one end.
      await page.waitForFunction(() => {
        const x = (id: string) =>
          (document.getElementById(id) as unknown as SVGRectElement).x.animVal
            .value;
        return (
          x("endless") > 0 && x("nested-endless") > 0 && x("finite") === 160
        );
      });
    });

    test("pauses endless SVG animations on their first frame", async ({
      page,
    }) => {
      await argosScreenshot(page, "with-svg-animation", { fullPage: false });

      const timeBefore = await page.evaluate(() => {
        const rect = document.getElementById(
          "endless",
        ) as unknown as SVGRectElement;
        const time = rect.ownerSVGElement!.getCurrentTime();
        (window as any).__ARGOS__.beforeEach({});
        return time;
      });

      // Both loops are held on their first frame, the nested one included.
      const paused = await readAnimations(page);
      expect(paused.endless).toEqual({ paused: true, time: 0, x: 0 });
      expect(paused.nestedEndless).toEqual({ paused: true, time: 0, x: 0 });

      // Cleanup hands the clocks back where they were, running.
      await page.evaluate(() => (window as any).__ARGOS__.afterEach());
      const restored = await readAnimations(page);
      expect(restored.endless.paused).toBe(false);
      expect(restored.nestedEndless.paused).toBe(false);
      // `getCurrentTime()` returns a single-precision float, so the round trip
      // can land a microsecond early.
      expect(restored.endless.time).toBeGreaterThan(timeBefore - 0.001);
    });

    test("leaves SVG animations that end alone", async ({ page }) => {
      await argosScreenshot(page, "with-finite-svg-animation", {
        fullPage: false,
      });

      await page.evaluate(() => (window as any).__ARGOS__.beforeEach({}));

      // Still on its last value, on a clock nobody paused.
      const { finite } = await readAnimations(page);
      expect(finite).toMatchObject({ paused: false, x: 160 });

      await page.evaluate(() => (window as any).__ARGOS__.afterEach());
    });

    test("does not pause SVG animations when disabled", async ({ page }) => {
      await argosScreenshot(page, "with-svg-animation-disabled", {
        fullPage: false,
      });

      await page.evaluate(() =>
        (window as any).__ARGOS__.beforeEach({
          options: { pauseSvgAnimations: false },
        }),
      );

      const { endless } = await readAnimations(page);
      expect(endless.paused).toBe(false);

      await page.evaluate(() => (window as any).__ARGOS__.afterEach());
    });
  });

  test.describe("with argosCSS", () => {
    test("evaluate custom CSS", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await argosScreenshot(page, "custom-css", {
        argosCSS: "body { background: blue; }",
      });
    });
  });

  test.describe("locale", () => {
    test("reads the language of the page", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await page.evaluate(() => {
        document.documentElement.lang = "fr-ch";
      });
      const [screenshot] = await argosScreenshot(page, "locale-from-page");
      const metadata = await readMetadata(screenshot!.path);
      expect(metadata?.locale).toBe("fr-CH");
    });

    test("leaves it unset without a valid lang attribute", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await page.evaluate(() => {
        document.documentElement.lang = "not a language";
      });
      const [screenshot] = await argosScreenshot(page, "locale-invalid");
      const metadata = await readMetadata(screenshot!.path);
      expect(metadata?.locale).toBeNull();
    });

    test("uses the `locale` option first", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      const [screenshot] = await argosScreenshot(page, "locale-option", {
        locale: "de",
      });
      const metadata = await readMetadata(screenshot!.path);
      expect(metadata?.locale).toBe("de");
    });
  });

  test.describe("with `diff`", () => {
    test("records a preset in the metadata", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      const [screenshot] = await argosScreenshot(page, "diff-option", {
        diff: "relaxed",
      });
      const metadata = await readMetadata(screenshot!.path);
      expect(metadata?.transient?.diff).toBe("relaxed");
    });

    test("records custom detectors in the metadata", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      const diff: DiffConfig = {
        detectors: [{ colorThreshold: 0.1, minDiffArea: "min(10px, 0.01%)" }],
        antialiasing: "subpixel",
      };
      const [screenshot] = await argosScreenshot(page, "diff-option-custom", {
        diff,
      });
      const metadata = await readMetadata(screenshot!.path);
      expect(metadata?.transient?.diff).toEqual(diff);
    });

    test("throws with invalid settings", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await expect(
        argosScreenshot(page, "diff-option-invalid", {
          // @ts-expect-error -- not a preset
          diff: "loose",
        }),
      ).rejects.toThrow('Invalid diff: "loose" is not a preset.');
    });

    test("throws with the removed `threshold`", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await expect(
        argosScreenshot(page, "threshold-option", {
          // @ts-expect-error -- removed option
          threshold: 0.2,
        }),
      ).rejects.toThrow('The "threshold" option was removed.');
    });
  });

  test.describe("with tags", () => {
    test("works", async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await argosScreenshot(page, "tags-option", {
        tag: ["snapshot-tag"],
      });
    });
  });

  test.describe("with Playwright test tags", { tag: ["@on-describe"] }, () => {
    test("captures test tags", { tag: "@on-test" }, async ({ page }) => {
      await page.goto(fixture("basic.html"));
      await argosScreenshot(page, "playwright-test-tags");
    });
  });
});

test.describe("#argosAriaSnapshot", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(fixture("aria.html"));
  });

  test("takes a an aria snapshot with the screenshot", async ({ page }) => {
    await argosScreenshot(page, "with-aria-snapshot", {
      ariaSnapshot: true,
    });
    await expectSnapshotToExists("with-aria-snapshot", "screenshot");
    await expectSnapshotToExists("with-aria-snapshot", "aria");
  });

  test("takes a an aria snapshot with the screenshot by viewport", async ({
    page,
  }) => {
    await argosScreenshot(page, "with-aria-snapshot-viewport", {
      ariaSnapshot: true,
      viewports: ["iphone-4", "macbook-16"],
    });
  });

  test("takes a an aria snapshot of the page", async ({ page }) => {
    await argosAriaSnapshot(page, "body-aria-snapshot");
    await expectSnapshotToExists("body-aria-snapshot", "aria");
  });

  test("takes a an aria snapshot of the transparent section", async ({
    page,
  }) => {
    await argosAriaSnapshot(page, "section-aria-snapshot", {
      element: "#transparent-section",
    });
    await expectSnapshotToExists("section-aria-snapshot", "aria");
  });
});
