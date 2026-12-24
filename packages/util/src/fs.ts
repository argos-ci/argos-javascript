import { randomBytes } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

const createDirectoryPromises = new Map<string, Promise<void>>();

/**
 * Create a directory if it doesn't exist.
 */
export async function createDirectory(pathname: string) {
  let promise = createDirectoryPromises.get(pathname);
  if (promise) {
    return promise;
  }

  promise = mkdir(pathname, { recursive: true }).then(() => {});
  createDirectoryPromises.set(pathname, promise);
  return promise;
}

/**
 * Resolve a path from a directory, and throw when it leads out of it: through
 * `..` segments, or because it is an absolute path.
 */
export function resolveInDirectory(directory: string, pathname: string) {
  const from = resolve(directory);
  const resolved = resolve(from, pathname);
  const relativePath = relative(from, resolved);
  if (
    relativePath === ".." ||
    relativePath.startsWith(`..${sep}`) ||
    // Another drive on Windows.
    isAbsolute(relativePath)
  ) {
    throw new Error(`"${pathname}" is outside of the "${from}" directory.`);
  }
  return resolved;
}

/**
 * Create temporary directory.
 */
export async function createTemporaryDirectory() {
  const osTmpDirectory = tmpdir();
  const path = join(osTmpDirectory, "argos." + randomBytes(16).toString("hex"));
  await createDirectory(path);
  return path;
}
