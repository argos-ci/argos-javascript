import type { TestReportOption, UploadParameters } from "@argos-ci/core";
import type { ArgosScreenshotOptions as PlaywrightScreenshotOptions } from "@argos-ci/playwright";
import type {
  ViewportOption,
  StabilizationPluginOptions,
} from "@argos-ci/browser";

/**
 * Configuration for the Argos Vitest reporter.
 * @see https://js-sdk-reference.argos-ci.com/interfaces/UploadParameters.html
 */
export interface ArgosReporterConfig extends UploadParameters {
  /**
   * If true, the reporter will not fail the test run when the upload fails.
   * @default false
   */
  ignoreUploadFailures?: boolean;

  /**
   * Upload the build at the end of the run. Set `false` to upload only the
   * test report.
   * @default true
   */
  uploadToArgos?: boolean;

  /**
   * Upload a test report from CI: how long each test took and whether it
   * passed. Set `false` to turn it off, or name the suite when one CI run has
   * several Vitest suites. A failed upload never fails the run.
   * Can also be turned off with `ARGOS_TEST_REPORT=false`.
   * @default true
   */
  testReport?: TestReportOption;
}

/**
 * Options passed when calling `argosScreenshot` from a browser test.
 *
 * These options cross the Vitest browser/node RPC boundary, so they must be
 * JSON-serializable. Non-serializable options (`beforeScreenshot`,
 * `afterScreenshot`, a `Locator`/`ElementHandle` `element`, …) can only be set
 * on the plugin via {@link ArgosVitestPluginOptions}.
 */
export interface VitestScreenshotOptions {
  /**
   * String selector of the element to take a screenshot of.
   * A `Locator`/`ElementHandle` cannot be used here because it can't be
   * serialized across the browser/node boundary — set it on the plugin instead.
   */
  element?: string;

  /**
   * Space to capture around the element, in CSS pixels, to include shadows,
   * outlines or anything overflowing its box. Requires `element`.
   * A number applies to every side. An array follows the CSS `padding`
   * shorthand: `[vertical, horizontal]`, `[top, horizontal, bottom]` or
   * `[top, right, bottom, left]`.
   * The captured area is clamped to the content of the test.
   */
  padding?: PlaywrightScreenshotOptions["padding"];

  /**
   * Viewports to take screenshots of.
   * Implemented by resizing the Vitest iframe (Playwright's native `viewports`
   * option does not work on a frame).
   */
  viewports?: ViewportOption[];

  /**
   * Capture the full page instead of fitting the screenshot to the content.
   * - `false` (default): the iframe grows to fit the content in both
   *   dimensions, so nothing is clipped.
   * - `true`: keep the viewport width and grow the height (Playwright-style
   *   full page).
   * @default false
   */
  fullPage?: boolean;

  /**
   * Custom CSS evaluated during the screenshot process.
   */
  argosCSS?: string;

  /**
   * Selectors of the elements to hide from the screenshot.
   * Hidden elements keep their space in the layout, like with the
   * `data-visual-test="transparent"` helper.
   * Selectors that match nothing are ignored.
   */
  hide?: string[];

  /**
   * Selectors of the elements to remove from the screenshot.
   * Removed elements no longer take space in the layout, like with the
   * `data-visual-test="removed"` helper.
   * Selectors that match nothing are ignored.
   */
  remove?: string[];

  /**
   * Selectors of the elements to cover with a box when the screenshot is
   * taken, like with the `data-visual-test="blackout"` helper.
   * Selectors that match nothing are ignored.
   */
  mask?: string[];

  /**
   * Color of the box covering the masked elements, in CSS color format.
   * @default "#FF00FF"
   */
  maskColor?: string;

  /**
   * How this screenshot is compared with its baseline: a preset name or
   * custom detectors. Wins over the plugin's `diff` and the project settings.
   * @example
   *    argosScreenshot("chart", { diff: "relaxed" })
   * @see https://argos-ci.com/docs/learn/platform-fundamentals/how-argos-detects-visual-differences#diff-settings
   */
  diff?: PlaywrightScreenshotOptions["diff"];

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
   *    argosScreenshot("home-variant-b", {
   *      baseName: ["home-variant-b", "home"],
   *    })
   */
  baseName?: string | string[];

  /**
   * Tag or array of tags to attach to the screenshot.
   */
  tag?: string | string[];

  /**
   * Description of the screenshot, shown next to it when reviewing the build
   * in Argos.
   */
  description?: string;

  /**
   * Capture an ARIA snapshot along with the screenshot.
   * @default false
   */
  ariaSnapshot?: boolean;

  /**
   * Disable hover effects by moving the mouse to the top-left corner.
   * @default true
   */
  disableHover?: boolean;

  /**
   * Wait for the UI to stabilize before taking the screenshot.
   * Set to `false` to disable stabilization or pass an object to customize it.
   * @default true
   */
  stabilize?: boolean | StabilizationPluginOptions;
}

/**
 * Options passed when calling `argosSnapshot`.
 *
 * `argosSnapshot` serializes any value to a file that Argos picks up and diffs,
 * mimicking {@link https://vitest.dev/guide/snapshot Vitest snapshots}. Unlike
 * `argosScreenshot`, it does not need a browser and works both in Vitest browser
 * tests and in plain Node tests.
 *
 * These options must be JSON-serializable so they can cross the Vitest
 * browser/node RPC boundary — the only exception is `serialize`, which is
 * applied on the test side *before* the value is sent to Node.
 */
export interface VitestSnapshotOptions {
  /**
   * Unique name of the snapshot.
   *
   * When omitted, Argos generates one automatically from the current test,
   * mimicking {@link https://vitest.dev/guide/snapshot Vitest's snapshot naming}.
   * The generated name includes the test file path so names stay unique across
   * files (Argos names are global across the build, unlike Vitest's per-file
   * `.snap`).
   */
  name?: string;

  /**
   * Folder where the snapshot is written.
   *
   * In Node tests this defaults to `"./snapshots"`. In browser tests it
   * defaults to the plugin `root`, and can only be a folder inside it.
   * @default "./snapshots"
   */
  root?: string;

  /**
   * Extension of the snapshot file. It also determines how Argos renders and
   * diffs the snapshot (e.g. `.txt`, `.json`, `.yml`, `.html`, `.md`).
   * @default ".txt"
   */
  extension?: string;

  /**
   * Tag or array of tags to attach to the snapshot.
   */
  tag?: string | string[];

  /**
   * Description of the snapshot, shown next to it when reviewing the build in
   * Argos.
   */
  description?: string;

  /**
   * Custom serializer used when `content` is not already a string.
   * Defaults to `@vitest/pretty-format` (the serializer Vitest itself uses).
   */
  serialize?: (content: unknown) => string;
}

/**
 * Subset of {@link VitestSnapshotOptions} that can cross the Vitest
 * browser/node RPC boundary. Excludes `serialize` (applied before the value is
 * sent to Node) and `name` (resolved on the test side and passed to the Node
 * primitives as a separate argument).
 */
export type SerializableSnapshotOptions = Omit<
  VitestSnapshotOptions,
  "serialize" | "name"
>;

/**
 * Options for the Argos Vitest plugin.
 *
 * Accepts every option supported by the Playwright `argosScreenshot` function
 * (including non-serializable ones like `beforeScreenshot`), all Argos upload
 * parameters, plus the plugin-specific options below. These act as defaults for
 * every screenshot and can be overridden per call with the serializable
 * {@link VitestScreenshotOptions}.
 */
export interface ArgosVitestPluginOptions
  extends ArgosReporterConfig, PlaywrightScreenshotOptions {
  /**
   * Upload the build to Argos at the end of the run. With `balancing`, test
   * reports are uploaded without it too: set `testReport` to `false` to turn
   * them off.
   * @default false
   */
  uploadToArgos?: boolean;

  /**
   * Split `--shard` runs by how long each file takes instead of by count, so
   * the shards finish together. Durations come from the test reports Argos
   * has, setup and imports included, and every shard gets the same ones and
   * computes the same split, as does a job run again. The test reports are
   * uploaded even without `uploadToArgos`, which then uploads no build, so a
   * suite without screenshots can be balanced too. When Argos has no
   * durations, or can't send any for the config (no token, no parallel nonce,
   * test reports turned off), Vitest shards the files itself. When Argos
   * can't be reached, the shard fails rather than run files other shards may
   * run too: run the job again. Your own `sequence.sequencer` still sorts the
   * files. Requires Vitest 4 or later.
   * @default false
   */
  balancing?: boolean;
}
