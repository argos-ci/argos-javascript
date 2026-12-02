import { defineConfig } from "tsdown";

export default defineConfig([
  {
    // `isArgos()`, imported by the preview and app code: CommonJS too, for app
    // tests run by Jest.
    entry: ["src/index.ts"],
    dts: true,
    format: ["esm", "cjs"],
  },
  {
    entry: ["src/test-runner.ts"],
    dts: true,
    format: ["esm"],
    deps: {
      neverBundle: [
        /^@argos-ci\//,
        "playwright",
        /^storybook/,
        "@storybook/test-runner",
      ],
    },
  },
  {
    entry: ["src/vitest-plugin.ts"],
    dts: true,
    format: ["esm"],
    deps: {
      neverBundle: [/^@argos-ci\//, "playwright", /^storybook/, /^vitest/],
    },
  },
  {
    entry: ["src/vitest-setup-file.ts", "src/vitest-setup-preview-file.ts"],
    dts: false,
    format: ["esm"],
    deps: {
      neverBundle: [/^@argos-ci\//, "playwright", /^storybook/, /^vitest/],
    },
  },
  {
    entry: ["src/vitest.ts"],
    dts: true,
    format: ["esm"],
    deps: {
      neverBundle: [/^@argos-ci\//, "playwright", /^storybook/, /^vitest/],
    },
  },
]);
