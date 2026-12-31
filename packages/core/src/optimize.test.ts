import { describe, it, expect } from "vitest";
import { join } from "node:path";
import { mkdtemp, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import sharp from "sharp";

import { getUploadedImage, optimizeScreenshot } from "./optimize";

const fixtures = join(__dirname, "../../../__fixtures__/screenshots");

async function exists(filepath: string) {
  try {
    await stat(filepath);
    return true;
  } catch {
    return false;
  }
}

// This test does not run on CI, a sharp install issue..
describe("#optimizeScreenshot", () => {
  it("optimizes image", async () => {
    const sourcePath = join(
      __dirname,
      "../../../__fixtures__/screenshots/penelope.jpg",
    );
    const optimizedPath = await optimizeScreenshot(sourcePath);
    expect(optimizedPath).not.toBe(sourcePath);
    expect(await exists(optimizedPath)).toBe(true);
  });
});

describe("#getUploadedImage", () => {
  const readPixels = (image: string | Buffer) => sharp(image).raw().toBuffer();

  it("returns a PNG that uploads with the same pixels as it is", async () => {
    const path = join(fixtures, "penelope.png");
    expect(await getUploadedImage(path)).toBe(path);
  });

  it("converts what uploading changes the pixels of", async () => {
    const directory = await mkdtemp(join(tmpdir(), "argos-optimize-"));
    const withProfile = join(directory, "display-p3.png");
    await sharp(join(fixtures, "penelope.png"))
      .withIccProfile("p3")
      .png()
      .toFile(withProfile);

    for (const path of [join(fixtures, "penelope.jpg"), withProfile]) {
      const image = await getUploadedImage(path);
      expect(image).toBeInstanceOf(Buffer);
      const uploaded = await readPixels(await optimizeScreenshot(path));
      expect((await readPixels(image)).equals(uploaded)).toBe(true);
    }
  });
});
