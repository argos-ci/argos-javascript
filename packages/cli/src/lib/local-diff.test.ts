import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { DiffConfig } from "@argos-ci/core";
import { writeMetadata, type ScreenshotMetadata } from "@argos-ci/util";
import sharp from "sharp";
import { beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_SCREENSHOT_FILES } from "../options";
import { CliError } from "./cli-error";
import { diffLocally, loadIris, pairScreenshots } from "./local-diff";

let baseline: string;
let screenshots: string;

beforeEach(async () => {
  const root = await mkdtemp(join(tmpdir(), "argos-local-diff-"));
  baseline = join(root, "baseline");
  screenshots = join(root, "screenshots");
  await mkdir(baseline);
  await mkdir(screenshots);
});

/** Write a white 200x200 image, with a red square of `change` pixels a side. */
async function writeImage(path: string, change = 0) {
  await mkdir(dirname(path), { recursive: true });
  const image = sharp({
    create: { width: 200, height: 200, channels: 3, background: "white" },
  });
  if (change > 0) {
    image.composite([
      {
        input: {
          create: {
            width: change,
            height: change,
            channels: 3,
            background: "red",
          },
        },
        left: 20,
        top: 20,
      },
    ]);
  }
  await writeFile(path, await image.png().toBuffer());
}

/** Write what an SDK leaves next to a screenshot for `argos upload`. */
async function writeTransientMetadata(
  path: string,
  transient: ScreenshotMetadata["transient"],
) {
  await writeMetadata(path, {
    automationLibrary: { name: "@playwright/test", version: "1.0.0" },
    sdk: { name: "@argos-ci/playwright", version: "1.0.0" },
    ...(transient && { transient }),
  });
}

function run(options: Partial<Parameters<typeof diffLocally>[0]> = {}) {
  return diffLocally({
    baseline,
    screenshots,
    files: [DEFAULT_SCREENSHOT_FILES],
    diff: "standard",
    ...options,
  });
}

describe("diffLocally", () => {
  it("sorts screenshots into changed, unchanged, added and removed", async () => {
    await writeImage(join(baseline, "chromium/home.png"));
    await writeImage(join(screenshots, "chromium/home.png"), 6);
    await writeImage(join(baseline, "same.png"));
    await writeImage(join(screenshots, "same.png"));
    await writeImage(join(screenshots, "new.png"));
    await writeImage(join(baseline, "old.png"));

    const { results } = await run();

    expect(results).toEqual([
      {
        name: "chromium/home.png",
        status: "changed",
        baseline: join(baseline, "chromium/home.png"),
        screenshot: join(screenshots, "chromium/home.png"),
        diff: "standard",
        score: 36 / 40_000,
        detectors: [
          { reported: true, score: 36 / 40_000 },
          { reported: false, score: 36 / 40_000 },
        ],
        mask: null,
      },
      {
        name: "new.png",
        status: "added",
        baseline: null,
        screenshot: join(screenshots, "new.png"),
        diff: null,
        score: null,
        detectors: null,
        mask: null,
      },
      expect.objectContaining({
        name: "same.png",
        status: "unchanged",
        score: 0,
      }),
      expect.objectContaining({
        name: "old.png",
        status: "removed",
        baseline: join(baseline, "old.png"),
        screenshot: null,
      }),
    ]);
  });

  it("compares with the settings given", async () => {
    await writeImage(join(baseline, "home.png"));
    await writeImage(join(screenshots, "home.png"), 2);

    const statuses = [];
    for (const diff of [
      "strict",
      "standard",
      { detectors: [{ colorThreshold: 0.1, minDiffArea: "4px" }] },
      { detectors: [{ colorThreshold: 0.1, minDiffArea: "5px" }] },
    ] satisfies DiffConfig[]) {
      const { results } = await run({ diff });
      statuses.push(results[0]?.status);
    }

    expect(statuses).toEqual(["changed", "unchanged", "changed", "unchanged"]);
  });

  it("lets a screenshot's own settings and base name win", async () => {
    await writeImage(join(baseline, "home.png"));
    const path = join(screenshots, "home-v2.png");
    await writeImage(path, 2);
    await writeTransientMetadata(path, {
      diff: "strict",
      baseName: ["missing.png", "home.png"],
    });

    const { results } = await run({ diff: "relaxed" });

    expect(results).toEqual([
      expect.objectContaining({
        name: "home-v2.png",
        status: "changed",
        baseline: join(baseline, "home.png"),
        diff: "strict",
      }),
    ]);
  });

  it("finds no change between a JPEG and the PNG Argos stored for it", async () => {
    const jpeg = join(
      import.meta.dirname,
      "../../../../__fixtures__/screenshots/penelope.jpg",
    );
    await copyFile(jpeg, join(screenshots, "penelope.jpg"));
    await writeFile(
      join(baseline, "penelope.jpg"),
      await sharp(jpeg).png().toBuffer(),
    );

    const { results } = await run({ diff: "strict" });

    expect(results[0]).toMatchObject({ status: "unchanged", score: 0 });
  });

  it("writes the masks of changed screenshots", async () => {
    await writeImage(join(baseline, "chromium/home.png"));
    await writeImage(join(screenshots, "chromium/home.png"), 6);
    await writeImage(join(baseline, "same.png"));
    await writeImage(join(screenshots, "same.png"));
    const output = join(dirname(baseline), "masks");

    const { results } = await run({ output });

    const mask = join(output, "chromium/home.png");
    expect(results.map((result) => result.mask)).toEqual([mask, null]);
    expect(await sharp(await readFile(mask)).metadata()).toMatchObject({
      format: "png",
      width: 200,
      height: 200,
    });
  });

  it("compares two images whatever their names", async () => {
    await writeImage(join(baseline, "before.png"));
    await writeImage(join(screenshots, "after.png"), 6);

    const { results } = await run({
      baseline: join(baseline, "before.png"),
      screenshots: join(screenshots, "after.png"),
    });

    expect(results).toEqual([
      expect.objectContaining({ name: "after.png", status: "changed" }),
    ]);
  });

  it("explains what it cannot compare", async () => {
    await writeImage(join(baseline, "home.png"));

    await expect(run()).rejects.toThrow(
      new CliError(`No image found in ${screenshots}.`),
    );
    const missing = join(screenshots, "nope");
    await expect(run({ screenshots: missing })).rejects.toThrow(
      new CliError(`${missing} does not exist.`),
    );
    await expect(run({ baseline: join(baseline, "home.png") })).rejects.toThrow(
      "Compare two directories or two images",
    );

    await writeFile(join(screenshots, "home.png"), "not an image");
    await expect(run()).rejects.toThrow('Could not compare "home.png"');
  });
});

describe("pairScreenshots", () => {
  const file = (name: string, baseNames: string[] | null = null) => ({
    name,
    path: `/${name}`,
    baseNames,
    diff: null,
  });

  it("keeps a baseline reached by a base name out of the removed ones", () => {
    expect(
      pairScreenshots(
        [file("a.png"), file("b.png"), file("c.png")],
        [file("b.png", ["a.png"])],
      ),
    ).toEqual([
      { name: "b.png", baseline: "/a.png", screenshot: "/b.png", diff: null },
      { name: "c.png", baseline: "/c.png", screenshot: null, diff: null },
    ]);
  });

  it("leaves failure screenshots out", () => {
    const name = "login (failed).png";
    expect(pairScreenshots([file(name)], [file(name)])).toEqual([
      { name, baseline: null, screenshot: `/${name}`, diff: null },
    ]);
    expect(
      pairScreenshots([file("login.png")], [file(name, ["login.png"])])[0],
    ).toEqual({ name, baseline: null, screenshot: `/${name}`, diff: null });
    expect(pairScreenshots([file(name)], [])).toEqual([]);
  });
});

describe("loadIris", () => {
  it("says where the engine runs when it cannot be loaded", async () => {
    await expect(
      loadIris(() => Promise.reject(new Error("Cannot find native binding"))),
    ).rejects.toThrow(/Could not load @argos-ci\/iris.*not on Alpine/);
  });
});
