import { promisify } from "node:util";
import { basename } from "node:path";
import sharp, { type FormatEnum, type Metadata, type Sharp } from "sharp";
import tmp from "tmp";
import { checkIsValidImageFile } from "./discovery";

export type ImageFormat = keyof FormatEnum;

const tmpFile = promisify<string>(tmp.file);

/**
 * Maximum number of pixels allowed in a screenshot.
 */
const MAX_PIXELS = 80_000_000;

/**
 * Default maximum width of a screenshot.
 * Used when the width or height of the image is not available.
 */
const DEFAULT_MAX_WIDTH = 2048;

type Dimensions = { width: number; height: number };

/**
 * Get the dimensions a screenshot is reduced to when it has too many pixels,
 * `null` when it is uploaded at its own size.
 */
function getMaxDimensions(
  metadata: Pick<Metadata, "width" | "height">,
): Dimensions | null {
  const { width, height } = metadata;

  // If there is no width or height, we will use the default maximum width.
  if (!width || !height) {
    return {
      width: DEFAULT_MAX_WIDTH,
      height: Math.floor(MAX_PIXELS / DEFAULT_MAX_WIDTH),
    };
  }

  const nbPixels = width * height;
  if (nbPixels <= MAX_PIXELS) {
    return null;
  }

  // If the orientation is portrait, we will use the default maximum width.
  if (width < height) {
    return {
      width: DEFAULT_MAX_WIDTH,
      height: Math.floor(MAX_PIXELS / DEFAULT_MAX_WIDTH),
    };
  }

  // If the orientation is landscape, we will compute a new ratio.
  const scaleFactor = Math.sqrt(MAX_PIXELS / nbPixels);
  return {
    width: Math.floor(width * scaleFactor),
    height: Math.floor(height * scaleFactor),
  };
}

function resizeScreenshot(
  filepath: string,
  maxDimensions: Dimensions | null,
): Sharp {
  const image = sharp(filepath);
  return maxDimensions
    ? image.resize(maxDimensions.width, maxDimensions.height, {
        fit: "inside",
        withoutEnlargement: true,
      })
    : image;
}

export async function optimizeScreenshot(filepath: string): Promise<string> {
  if (!checkIsValidImageFile(filepath)) {
    return filepath;
  }

  try {
    const [resultFilePath, metadata] = await Promise.all([
      tmpFile(),
      sharp(filepath).metadata(),
    ]);

    const { width, height } = metadata;
    const maxDimensions = getMaxDimensions(metadata);
    await resizeScreenshot(filepath, maxDimensions)
      .png({ force: true })
      .toFile(resultFilePath);

    // Warn if the image was resized
    if (width && height && maxDimensions) {
      const { width: maxWidth, height: maxHeight } = maxDimensions;
      const widthRatio = maxWidth / width;
      const heightRatio = maxHeight / height;
      const scaleFactor = Math.min(widthRatio, heightRatio);

      const newWidth = Math.floor(width * scaleFactor);
      const newHeight = Math.floor(height * scaleFactor);

      console.warn(
        `Image ${basename(filepath)} resized from ${width}x${height} to ${newWidth}x${newHeight}.`,
      );
    }

    return resultFilePath;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Error";
    throw new Error(`Error while processing image (${filepath}): ${message}`, {
      cause: error,
    });
  }
}

/**
 * Get a screenshot with the pixels Argos would store for it, to compare it
 * without uploading it. `optimizeScreenshot` changes those of a JPEG, of an
 * image with a color profile or more than 8 bits a channel, and of one that is
 * too large. Any other PNG keeps its pixels, so its own path is returned.
 */
export async function getUploadedImage(
  filepath: string,
): Promise<string | Buffer> {
  if (!checkIsValidImageFile(filepath)) {
    return filepath;
  }
  const metadata = await sharp(filepath).metadata();
  const maxDimensions = getMaxDimensions(metadata);
  const keepsPixels =
    metadata.format === "png" &&
    metadata.depth === "uchar" &&
    !metadata.hasProfile &&
    !maxDimensions;
  if (keepsPixels) {
    return filepath;
  }
  // Read once, so compressing it would be wasted.
  return resizeScreenshot(filepath, maxDimensions)
    .png({ force: true, compressionLevel: 0 })
    .toBuffer();
}
