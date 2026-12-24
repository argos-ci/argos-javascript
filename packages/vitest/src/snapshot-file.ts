import { writeFile } from "node:fs/promises";
import { dirname, relative } from "node:path";
import { getSnapshotMimeType } from "@argos-ci/core";
import {
  createDirectory,
  getGitRepositoryPath,
  getMetadataPath,
  getScreenshotName,
  resolveInDirectory,
  writeMetadata,
  type ScreenshotMetadata,
} from "@argos-ci/util";
import type { ArgosAttachment } from "@argos-ci/playwright";
import type { TestMetadata } from "./metadata";
import type { SerializableSnapshotOptions } from "./options";
import type { StorybookContext } from "./storybook";
import {
  getArgosVitestVersion,
  getVitestVersion,
  resolveStorybookLibrary,
} from "./version";

/**
 * Resolve a `test` metadata's `location.file` relative to the git repository,
 * matching the Playwright SDK. The test side reports an absolute path.
 */
async function resolveTestLocation(test: TestMetadata): Promise<TestMetadata> {
  if (!test?.location) {
    return test;
  }
  const repositoryPath = await getGitRepositoryPath();
  if (!repositoryPath) {
    return test;
  }
  return {
    ...test,
    location: {
      ...test.location,
      file: relative(repositoryPath, test.location.file),
    },
  };
}

/**
 * Default folder where snapshots are written when no `root` is provided.
 * Matches the plugin default so Node and browser snapshots land together.
 */
export const DEFAULT_SNAPSHOTS_ROOT = "./snapshots";

/**
 * Default extension of a serialized snapshot file.
 */
const DEFAULT_EXTENSION = ".txt";

/**
 * Marker inserted before the extension so the reporter can reliably pick up
 * snapshots (`**\/*.snapshot.*`) without matching screenshots or ARIA files.
 */
const SNAPSHOT_INFIX = ".snapshot";

/**
 * A plain file extension (`.txt`, `yml`, `.api.json`). It ends the path of the
 * snapshot file, so it must not contain anything that could change its folder.
 */
const EXTENSION_REGEX = /^\.?\w[\w.-]*$/;

/**
 * Normalize a user-provided extension to a leading-dot form (`.txt`).
 */
function normalizeExtension(extension: string): string {
  if (!EXTENSION_REGEX.test(extension)) {
    throw new Error(
      `Invalid snapshot \`extension\`: ${JSON.stringify(extension)}. Use a file extension like ".json".`,
    );
  }
  return extension.startsWith(".") ? extension : `.${extension}`;
}

/**
 * Write a serialized snapshot (and its metadata) to disk and return the
 * corresponding Argos attachments.
 *
 * This is the shared Node-side primitive used by both the browser command (which
 * receives the already-serialized string over RPC) and the Node code path.
 */
export async function writeSnapshotFile(
  name: string,
  content: string,
  options: SerializableSnapshotOptions = {},
  test?: TestMetadata,
  captureIndex?: number | null,
  storybook?: StorybookContext | null,
): Promise<ArgosAttachment[]> {
  if (!name) {
    throw new Error("The `name` argument is required.");
  }

  const root = options.root ?? DEFAULT_SNAPSHOTS_ROOT;
  const extension = normalizeExtension(options.extension ?? DEFAULT_EXTENSION);
  const filename = `${getScreenshotName(name)}${SNAPSHOT_INFIX}${extension}`;
  const snapshotPath = resolveInDirectory(root, filename);

  const [storybookLibrary, vitestVersion, sdkVersion, resolvedTest] =
    await Promise.all([
      // Resolved from the test file (still absolute here), where the user
      // installs Storybook.
      storybook
        ? resolveStorybookLibrary(storybook, test?.location?.file)
        : null,
      getVitestVersion(),
      getArgosVitestVersion(),
      resolveTestLocation(test),
    ]);

  const tags = options.tag
    ? Array.isArray(options.tag)
      ? options.tag
      : [options.tag]
    : undefined;

  const metadata: ScreenshotMetadata = {
    // A snapshot of a story reports Storybook, like its screenshots.
    // Otherwise, `argosSnapshot` does not rely on a browser, so Vitest itself
    // is the automation library that produced the snapshot.
    automationLibrary: storybookLibrary ?? {
      name: "vitest",
      version: vitestVersion,
    },
    sdk: { name: "@argos-ci/vitest", version: sdkVersion },
    ...(storybook?.story ? { story: storybook.story } : {}),
    ...(tags ? { tags } : {}),
    ...(options.description ? { description: options.description } : {}),
    ...(resolvedTest ? { test: resolvedTest } : {}),
    ...(captureIndex != null ? { capture: { index: captureIndex } } : {}),
  };

  await createDirectory(dirname(snapshotPath));
  await Promise.all([
    writeFile(snapshotPath, content, "utf-8"),
    writeMetadata(snapshotPath, metadata),
  ]);

  return [
    {
      name: `argos/snapshot___${name}`,
      contentType: getSnapshotMimeType(snapshotPath),
      path: snapshotPath,
    },
    {
      name: `argos/snapshot/metadata___${name}`,
      contentType: "application/json",
      path: getMetadataPath(snapshotPath),
    },
  ];
}
