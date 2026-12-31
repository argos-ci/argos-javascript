import { mkdir, stat, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { basename, dirname, join } from "node:path";
import {
  discoverSnapshots,
  getUploadedImage,
  type DiffConfig,
} from "@argos-ci/core";
import type * as IrisModule from "@argos-ci/iris";
import {
  getIrisDiffOptions,
  normalizeBaseNames,
  readMetadata,
} from "@argos-ci/util";

import { fail } from "./cli-error";

type Iris = typeof IrisModule;

type ScreenshotFile = { name: string; path: string };

/** A screenshot, with what its SDK set for it. */
type Screenshot = ScreenshotFile & {
  baseNames: string[] | null;
  diff: DiffConfig | null;
};

/** A screenshot next to its baseline, before they are compared. */
type ScreenshotPair = {
  name: string;
  /** Path of the baseline, `null` for an added screenshot. */
  baseline: string | null;
  /** Path of the screenshot, `null` for a removed one. */
  screenshot: string | null;
  /** Settings the screenshot sets for itself. */
  diff: DiffConfig | null;
};

export type LocalDiffResult = Omit<ScreenshotPair, "diff"> & {
  /** Named after the statuses Argos gives the snapshots of a build. */
  status: "changed" | "unchanged" | "added" | "removed" | "failure";
  /** Settings the pair was compared with, `null` when it was not compared. */
  diff: DiffConfig | null;
  /** Share of the image that changed, `null` when it was not compared. */
  score: number | null;
  /** What each detector of `diff` saw, `null` when it was not compared. */
  detectors: { reported: boolean; score: number }[] | null;
  /** Path of the diff mask, when it changed and masks were asked for. */
  mask: string | null;
};

export type LocalDiff = {
  baseline: string;
  screenshots: string;
  /** Settings of the screenshots that don't set their own. */
  diff: DiffConfig;
  /** Directory the masks were written to. */
  output: string | null;
  results: LocalDiffResult[];
};

/** Screenshots Playwright takes when a test fails: Argos never compares them. */
const FAILURE_NAME = / \(failed\)\./;

/**
 * Pairs compared at the same time. The engine takes several threads for each,
 * and holds both decoded images: more pairs would only take more memory.
 */
const CONCURRENCY = Math.min(8, Math.ceil(availableParallelism() / 2));

/**
 * Load the engine Argos compares screenshots with. It is a native addon, so it
 * is only loaded by the command that needs it: the others work everywhere.
 */
export async function loadIris(
  importIris: () => Promise<Iris> = () => import("@argos-ci/iris"),
): Promise<Iris> {
  try {
    return await importIris();
  } catch {
    fail(
      `Could not load @argos-ci/iris, which compares the screenshots, on ${process.platform}-${process.arch}. ` +
        "It runs on macOS, Windows (x64) and Linux with glibc, so not on Alpine. " +
        "On one of these, install the CLI again without leaving out optional dependencies.",
    );
  }
}

/**
 * Pair screenshots with their baseline the way Argos does for a build: by
 * name, or by the first of its base names the baseline has. A baseline left
 * without a screenshot is a removed one. The screenshots of failed tests are
 * neither compared nor removed.
 */
export function pairScreenshots(
  baselines: ScreenshotFile[],
  screenshots: Screenshot[],
): ScreenshotPair[] {
  const baselineByName = new Map(baselines.map((file) => [file.name, file]));
  const removed = new Map(
    baselines
      .filter((file) => !FAILURE_NAME.test(file.name))
      .map((file) => [file.name, file]),
  );
  const pairs = screenshots.map((file): ScreenshotPair => {
    const candidates = FAILURE_NAME.test(file.name)
      ? []
      : (file.baseNames ?? [file.name]);
    const baseline = candidates
      .map((name) => baselineByName.get(name))
      .find((candidate) => candidate !== undefined);
    removed.delete(file.name);
    if (baseline) {
      removed.delete(baseline.name);
    }
    return {
      name: file.name,
      baseline: baseline?.path ?? null,
      screenshot: file.path,
      diff: file.diff,
    };
  });
  return [
    ...pairs,
    ...Array.from(removed.values(), (file) => ({
      name: file.name,
      baseline: file.path,
      screenshot: null,
      diff: null,
    })),
  ];
}

async function checkIsDirectory(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      fail(`${path} does not exist.`);
    }
    throw error;
  }
}

/** Read what an SDK left next to a screenshot for `argos upload`. */
async function readScreenshot(file: ScreenshotFile): Promise<Screenshot> {
  const metadata = await readMetadata(file.path);
  return {
    ...file,
    baseNames: normalizeBaseNames(metadata?.transient?.baseName),
    diff: metadata?.transient?.diff ?? null,
  };
}

async function findPairs(args: {
  baseline: string;
  screenshots: string;
  files: string[];
  ignore: string[];
}): Promise<ScreenshotPair[]> {
  const { baseline, screenshots, files, ignore } = args;
  const [isBaselineDirectory, isScreenshotsDirectory] = await Promise.all([
    checkIsDirectory(baseline),
    checkIsDirectory(screenshots),
  ]);
  if (isBaselineDirectory !== isScreenshotsDirectory) {
    fail("Compare two directories or two images, not one of each.");
  }
  if (!isScreenshotsDirectory) {
    const { name, path, diff } = await readScreenshot({
      name: basename(screenshots),
      path: screenshots,
    });
    return [{ name, baseline, screenshot: path, diff }];
  }
  const discover = async (root: string) => {
    const found = await discoverSnapshots(files, { root, ignore });
    if (found.length === 0) {
      fail(`No image found in ${root}.`);
    }
    return found.sort((a, b) => a.name.localeCompare(b.name));
  };
  const [baselineFiles, screenshotFiles] = await Promise.all([
    discover(baseline),
    discover(screenshots),
  ]);
  return pairScreenshots(
    baselineFiles,
    await Promise.all(screenshotFiles.map(readScreenshot)),
  );
}

/** Get where the mask of a screenshot goes. Masks are PNGs. */
function getMaskPath(output: string, name: string): string {
  return join(output, /\.png$/i.test(name) ? name : `${name}.png`);
}

async function comparePair(
  iris: Iris,
  pair: ScreenshotPair,
  options: { diff: DiffConfig; output: string | null },
): Promise<LocalDiffResult> {
  const { name, baseline, screenshot } = pair;
  if (baseline === null || screenshot === null) {
    const status = (() => {
      if (screenshot === null) {
        return "removed";
      }
      return FAILURE_NAME.test(name) ? "failure" : "added";
    })();
    return {
      ...pair,
      status,
      diff: null,
      score: null,
      detectors: null,
      mask: null,
    };
  }
  // A screenshot's own settings win, as they do on Argos.
  const diff = pair.diff ?? options.diff;
  const result = await Promise.all([
    getUploadedImage(baseline),
    getUploadedImage(screenshot),
  ])
    .then(([base, head]) =>
      iris.diff(base, head, {
        ...getIrisDiffOptions(diff),
        fingerprint: false,
        shifts: false,
      }),
    )
    .catch((error: unknown) => {
      const reason = error instanceof Error ? error.message : String(error);
      return fail(`Could not compare "${name}": ${reason}`);
    });
  let mask: string | null = null;
  if (options.output !== null && result.mask?.data) {
    mask = getMaskPath(options.output, name);
    await mkdir(dirname(mask), { recursive: true });
    await writeFile(mask, result.mask.data);
  }
  return {
    ...pair,
    status: result.score > 0 ? "changed" : "unchanged",
    diff,
    score: result.score,
    detectors: result.tiers.map(({ reported, score }) => ({ reported, score })),
    mask,
  };
}

/**
 * Compare screenshots with their baseline on this machine, with the engine and
 * the settings Argos uses, so both give the same scores and verdicts.
 */
export async function diffLocally(args: {
  /** Directory of the baseline, or a single image. */
  baseline: string;
  /** Directory of the screenshots, or a single image. */
  screenshots: string;
  /** Settings of the screenshots that don't set their own. */
  diff: DiffConfig;
  /** Globs of the images to compare, in both directories. */
  files: string[];
  ignore?: string[] | undefined;
  /** Directory to write the masks to. */
  output?: string | undefined;
}): Promise<LocalDiff> {
  const { baseline, screenshots, diff, files, ignore = [] } = args;
  const output = args.output ?? null;
  const iris = await loadIris();
  const pairs = await findPairs({ baseline, screenshots, files, ignore });
  const results = new Array<LocalDiffResult>(pairs.length);
  // Shared by the workers: each takes the next pair when it is done with one.
  const queue = pairs.entries();
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (const [index, pair] of queue) {
        results[index] = await comparePair(iris, pair, { diff, output });
      }
    }),
  );
  return { baseline, screenshots, diff, output, results };
}
