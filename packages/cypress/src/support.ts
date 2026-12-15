import "cypress-wait-until";
import {
  type ArgosGlobal,
  resolveViewport,
  type StabilizationContext,
  type StabilizationPluginOptions,
  type ViewportOption,
} from "@argos-ci/browser";
import { getGlobalScript } from "@argos-ci/browser";
import {
  clampPadding,
  type DiffConfig,
  type ElementPadding,
  getDiffOption,
  getMetadataPath,
  resolvePadding,
  getScreenshotName,
  getTestRunKey,
  nextCaptureIndex,
  normalizeBaseNames,
  type ScreenshotMetadata,
} from "@argos-ci/util/browser";
import { version } from "../package.json";
import { NAME_PREFIX } from "./shared";

type ArgosScreenshotOptions = Partial<
  Cypress.Loggable & Cypress.Timeoutable & Cypress.ScreenshotOptions
> & {
  /**
   * Viewports to take screenshots of.
   */
  viewports?: ViewportOption[];

  /**
   * Space to capture around the element, in CSS pixels, to include shadows,
   * outlines or anything overflowing its box. Only applies when the command
   * is chained off an element.
   * A number applies to every side. An array follows the CSS `padding`
   * shorthand: `[vertical, horizontal]`, `[top, horizontal, bottom]` or
   * `[top, right, bottom, left]`.
   * The captured area is clamped to the page.
   * @example
   *    cy.get("[role=dialog]").argosScreenshot("dialog", { padding: 16 })
   */
  padding?: ElementPadding;

  /**
   * Custom CSS evaluated during the screenshot process.
   */
  argosCSS?: string;

  /**
   * Selectors of the elements to hide from the screenshot.
   * Hidden elements keep their space in the layout, like with the
   * `data-visual-test="transparent"` helper.
   * Selectors that match nothing are ignored.
   * @example
   *    cy.argosScreenshot("home", { hide: ["#clock", ".avatar"] })
   */
  hide?: string[];

  /**
   * Selectors of the elements to remove from the screenshot.
   * Removed elements no longer take space in the layout, like with the
   * `data-visual-test="removed"` helper.
   * Selectors that match nothing are ignored.
   * @example
   *    cy.argosScreenshot("home", { remove: [".cookie-banner"] })
   */
  remove?: string[];

  /**
   * How this screenshot is compared with its baseline: a preset name or
   * custom detectors. Wins over the global `diff` and the project settings.
   * @example
   *    cy.argosScreenshot("chart", { diff: "relaxed" })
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
   *    cy.argosScreenshot("home-variant-b", {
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

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /**
       * Stabilize the UI and takes a screenshot of the application under test.
       *
       * @see https://argos-ci.com/docs/reference/cypress
       * @example
       *    cy.argosScreenshot("my-screenshot")
       *    cy.get(".post").argosScreenshot()
       */
      argosScreenshot: (
        /**
         * Name of the screenshot. Must be unique.
         */
        name: string,
        /**
         * Options for the screenshot.
         */
        options?: ArgosScreenshotOptions,
      ) => Chainable<null>;
    }
  }
}

function injectArgos() {
  cy.window({ log: false }).then((window) => {
    if (typeof (window as any).__ARGOS__ !== "undefined") {
      return;
    }
    window.eval(getGlobalScript());
  });
}

/**
 * Get the stabilization context from the options.
 */
function getStabilizationContext(
  options: ArgosScreenshotOptions,
): StabilizationContext {
  const { argosCSS, viewports } = options;
  const fullPage = !options.capture || options.capture === "fullPage";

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
function beforeAll(options: ArgosScreenshotOptions) {
  const context = getStabilizationContext(options);

  cy.window({ log: false }).then((window) =>
    ((window as any).__ARGOS__ as ArgosGlobal).beforeAll(context),
  );

  return () => {
    cy.window({ log: false }).then((window) =>
      ((window as any).__ARGOS__ as ArgosGlobal).afterAll(),
    );
  };
}

/**
 * Run before taking each screenshot.
 */
function beforeEach(options: ArgosScreenshotOptions) {
  const context = getStabilizationContext(options);

  cy.window({ log: false }).then((window) =>
    ((window as any).__ARGOS__ as ArgosGlobal).beforeEach(context),
  );

  return () => {
    cy.window({ log: false }).then((window) =>
      ((window as any).__ARGOS__ as ArgosGlobal).afterEach(),
    );
  };
}

/**
 * Apply the `hide` and `remove` options until `afterEach` runs, as if the
 * matched elements had the `data-visual-test` helper attribute.
 */
function applyHelpers({
  hide = [],
  remove = [],
}: Pick<ArgosScreenshotOptions, "hide" | "remove">) {
  if (hide.length === 0 && remove.length === 0) {
    return;
  }

  cy.window({ log: false }).then((window) => {
    const argos = (window as any).__ARGOS__ as ArgosGlobal;
    const select = (selector: string) =>
      Cypress.$(selector, window.document).toArray();
    hide.forEach((selector) =>
      argos.applyHelper(select(selector), "transparent"),
    );
    remove.forEach((selector) =>
      argos.applyHelper(select(selector), "removed"),
    );
  });
}

function getRetries(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }
  const retries = Math.floor(value);
  return retries < 0 ? 0 : retries;
}

/**
 * Reduce the padding so the captured area stays within the page: Cypress
 * would shift the area back into the page instead.
 */
function clampPaddingToPage(
  window: Window,
  element: Element,
  padding: ElementPadding,
) {
  const rect = element.getBoundingClientRect();
  const metrics = (
    (window as any).__ARGOS__ as ArgosGlobal
  ).getDocumentMetrics();
  return clampPadding(
    {
      x: rect.x + metrics.scrollX,
      y: rect.y + metrics.scrollY,
      width: rect.width,
      height: rect.height,
    },
    resolvePadding(padding),
    { x: 0, y: 0, width: metrics.width, height: metrics.height },
  );
}

/**
 * Wait for the UI to be ready before taking the screenshot.
 */
function waitForReadiness(options: ArgosScreenshotOptions) {
  const context = getStabilizationContext(options);

  cy.waitUntil(() =>
    cy.window({ log: false }).then((window) => {
      const isStable = ((window as any).__ARGOS__ as ArgosGlobal).waitFor(
        context,
      );

      if (isStable) {
        return true;
      }

      const failureReasons = (
        (window as any).__ARGOS__ as ArgosGlobal
      ).getWaitFailureExplanations(context);

      failureReasons.forEach((reason) => {
        cy.log(`[argos] stability: ${reason}`);
      });

      return false;
    }),
  );
}

Cypress.Commands.add(
  "argosScreenshot",
  { prevSubject: ["optional", "element", "window", "document"] },
  (subject, name, options = {}) => {
    const {
      viewports,
      argosCSS: _argosCSS,
      tag,
      description,
      locale: localeOption,
      baseName,
      blackout,
      onAfterScreenshot,
      hide,
      remove,
      padding,
      diff: _diff,
      ...cypressOptions
    } = options;

    const baseNames = normalizeBaseNames(baseName);
    const diff = getDiffOption(options);
    if (!name) {
      throw new Error("The `name` argument is required.");
    }

    Cypress.log({
      name: "argosScreenshot",
      displayName: `Argos Screenshot`,
      message: name,
    });

    injectArgos();

    // One index per command, not per file: the viewport variants below are the
    // same step of the journey seen at several widths, so they share it.
    const captureIndex = nextCaptureIndex(
      getTestRunKey({
        titlePath: Cypress.currentTest.titlePath,
        retry: Cypress.currentRetry,
      }),
    );

    const afterAll = beforeAll(options);

    function stabilizeAndScreenshot(name: string, baseNames: string[] | null) {
      waitForReadiness(options);
      applyHelpers({ hide, remove });
      const afterEach = beforeEach(options);
      waitForReadiness(options);

      const ref: any = {};

      const element = Cypress.dom.isJquery(subject) ? subject.get(0) : null;

      // In a command, so the element is measured once the page is stable.
      cy.window({ log: false }).then((window) => {
        cy.wrap(subject).screenshot(`${NAME_PREFIX}${name}`, {
          blackout: ['[data-visual-test="blackout"]'].concat(blackout || []),
          onAfterScreenshot: ($el, props) => {
            ref.props = props;
            onAfterScreenshot?.($el, props);
          },
          ...cypressOptions,
          // Cypress ignores the padding of other screenshots.
          ...(padding !== undefined
            ? {
                padding: element
                  ? clampPaddingToPage(window, element, padding)
                  : padding,
              }
            : {}),
        });
      });

      cy.window({ log: false }).then((window) => {
        const mediaType = (
          (window as any).__ARGOS__ as ArgosGlobal
        ).getMediaType();
        const colorScheme = (
          (window as any).__ARGOS__ as ArgosGlobal
        ).getColorScheme();
        const locale =
          localeOption ??
          ((window as any).__ARGOS__ as ArgosGlobal).getLocale();

        const metadata: ScreenshotMetadata = {
          url: window.location.href,
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight,
          },
          colorScheme,
          mediaType,
          locale,
          test: {
            title: Cypress.currentTest.title,
            titlePath: Cypress.currentTest.titlePath,
            retry: Cypress.currentRetry,
            // @ts-expect-error - private property
            retries: getRetries(cy.state("runnable")._retries),
          },
          browser: {
            name: Cypress.browser.name,
            version: Cypress.browser.version,
          },
          automationLibrary: {
            name: "cypress",
            version: Cypress.version,
          },
          sdk: {
            name: "@argos-ci/cypress",
            version,
          },
          capture: { index: captureIndex },
        };

        metadata.transient = {};

        if (baseNames) {
          metadata.transient.baseName = baseNames;
        }

        if (tag) {
          metadata.tags = Array.isArray(tag) ? tag : [tag];
        }

        if (description) {
          metadata.description = description;
        }

        if (diff !== undefined) {
          metadata.transient.diff = diff;
        }

        cy.writeFile(getMetadataPath(ref.props.path), JSON.stringify(metadata));
      });

      afterEach();
    }

    if (viewports) {
      for (const viewport of viewports) {
        const viewportSize = resolveViewport(viewport);
        cy.viewport(viewportSize.width, viewportSize.height);
        // The viewport suffix is part of the name, so the baselines need it too.
        stabilizeAndScreenshot(
          getScreenshotName(name, { viewportWidth: viewportSize.width }),
          baseNames?.map((baseName) =>
            getScreenshotName(baseName, { viewportWidth: viewportSize.width }),
          ) ?? null,
        );
      }

      // Restore the original viewport
      cy.viewport(
        Cypress.config("viewportWidth"),
        Cypress.config("viewportHeight"),
      );
    } else {
      stabilizeAndScreenshot(name, baseNames);
    }

    afterAll();
  },
);
