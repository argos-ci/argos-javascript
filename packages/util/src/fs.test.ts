import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveInDirectory } from "./fs";

const directory = resolve("/project/screenshots");

describe("resolveInDirectory", () => {
  it.each(["home.png", "nested/home.png", "nested/../home.png", "..home.png"])(
    "resolves %s",
    (pathname) => {
      expect(resolveInDirectory(directory, pathname)).toBe(
        join(directory, pathname),
      );
    },
  );

  it("accepts an absolute path in the directory", () => {
    const pathname = join(directory, "home.png");
    expect(resolveInDirectory(directory, pathname)).toBe(pathname);
    expect(resolveInDirectory(directory, directory)).toBe(directory);
  });

  it("resolves a relative directory from the current one", () => {
    expect(resolveInDirectory("./screenshots", "home.png")).toBe(
      resolve("screenshots/home.png"),
    );
  });

  it.each([
    "..",
    "../home.png",
    "nested/../../home.png",
    "../screenshots-other/home.png",
    "/home.png",
  ])("throws for %s", (pathname) => {
    expect(() => resolveInDirectory(directory, pathname)).toThrow(
      "is outside of",
    );
  });
});
