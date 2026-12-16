import { defineConfig } from "@playwright/test";

/** The run `balancing.test.ts` starts. It opens no browser. */
export default defineConfig({
  testMatch: "*.pw.ts",
  workers: 1,
  projects: [{ name: "main" }],
  reporter: [
    ["list"],
    ["../../src/reporter.ts", { balancing: true, uploadToArgos: false }],
  ],
});
