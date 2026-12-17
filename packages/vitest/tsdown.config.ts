import { defineConfig } from "tsdown";

export default defineConfig([
  {
    entry: ["src/index.ts"],
    dts: true,
    format: ["esm"],
    deps: {
      // `@vitest/pretty-format` is intentionally bundled: keeping it external
      // makes its own transitive dep (`tinyrainbow`) unresolvable when Vitest
      // pre-bundles this package for the browser.
      neverBundle: [
        /^@argos-ci\//,
        "playwright",
        /^vitest/,
        "@vitest/browser",
        "@vitest/browser-playwright",
      ],
    },
  },
  {
    // Built together: the reporter `internal` sets up for another SDK's plugin
    // must be an instance of the `ArgosReporter` that `plugin` exports.
    entry: ["src/plugin.ts", "src/internal.ts"],
    dts: true,
    format: ["esm"],
    deps: {
      // `@vitest/pretty-format` is intentionally bundled: keeping it external
      // makes its own transitive dep (`tinyrainbow`) unresolvable when Vitest
      // pre-bundles this package for the browser.
      neverBundle: [
        /^@argos-ci\//,
        "playwright",
        /^vitest/,
        "@vitest/browser",
        "@vitest/browser-playwright",
      ],
    },
  },
  {
    entry: ["src/storybook-annotations.ts"],
    dts: true,
    format: ["esm"],
    deps: {
      neverBundle: [/^@argos-ci\//, /^vitest/],
    },
  },
  {
    entry: ["src/storybook-setup-file.ts"],
    format: ["esm"],
    deps: {
      neverBundle: [/^@argos-ci\//, /^vitest/],
    },
  },
]);
