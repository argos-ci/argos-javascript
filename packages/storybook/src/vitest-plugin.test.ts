import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TestSequencer, TestSequencerConstructor } from "vitest/node";
import type * as ArgosCore from "@argos-ci/core";

const { planReporterShard, uploadReporterTestReport } = vi.hoisted(() => ({
  planReporterShard: vi.fn(),
  uploadReporterTestReport: vi.fn(),
}));
// The built `@argos-ci/vitest` runs, its requests to Argos apart.
vi.mock("@argos-ci/core", async (importOriginal) => ({
  ...(await importOriginal<typeof ArgosCore>()),
  planReporterShard,
  uploadReporterTestReport,
}));

import {
  ArgosReporter,
  argosVitestPlugin as argosVitestSdkPlugin,
} from "@argos-ci/vitest/plugin";
import {
  argosVitestPlugin,
  type ArgosVitestPluginOptions,
} from "./vitest-plugin";

const USER_SETUP_FILE = "/project/.storybook/vitest.setup.ts";

class UserSequencer {}

/** The second shard of a run of two. */
function createVitest() {
  return {
    version: "5.1.2",
    config: {
      reporters: [] as ArgosReporter[],
      shard: { index: 2, count: 2 },
      sequence: { sequencer: UserSequencer },
    },
  };
}

/**
 * Run the plugin's `configureVitest` hook for `projects` projects of the same
 * Vitest run, the way Vitest does for each browser of `browser.instances`.
 */
function configure(
  options: ArgosVitestPluginOptions = {},
  { projects = 1, vitest = createVitest() } = {},
) {
  const plugin = argosVitestPlugin(options) as any;
  // Each project has its own setup files; all of them end up the same.
  let setupFiles: string[] = [];
  for (let index = 0; index < projects; index++) {
    setupFiles = [USER_SETUP_FILE];
    plugin.configureVitest({ vitest, project: { config: { setupFiles } } });
  }
  return { setupFiles, vitest, reporters: vitest.config.reporters };
}

/** Shard the run, then end it. */
async function run(vitest: ReturnType<typeof createVitest>) {
  const Sequencer = vitest.config.sequence
    .sequencer as unknown as TestSequencerConstructor;
  const sequencer: TestSequencer = new Sequencer(vitest as any);
  await sequencer.shard([{}] as any);
  for (const reporter of vitest.config.reporters) {
    reporter.onInit(vitest as any);
    await reporter.onTestRunEnd([]);
  }
}

describe("argosVitestPlugin", () => {
  it("registers the preview setup ahead of the user's setup files", () => {
    const { setupFiles } = configure();

    // The user's setup file loads the preview: `isArgos()` must already be
    // true, and addon preview modules capture a channel when imported, so ours
    // has to install one first.
    expect(setupFiles[0]).toMatch(/vitest-setup-preview-file\.mjs$/);
    expect(setupFiles).toContain(USER_SETUP_FILE);
  });

  it("registers the screenshot setup after the user's setup files", () => {
    const { setupFiles } = configure();

    // `afterEach` hooks run in reverse registration order, so registering last
    // is what makes the screenshot happen before Storybook unmounts the story.
    expect(setupFiles.at(-1)).toMatch(/vitest-setup-file\.mjs$/);
  });

  it("adds the Argos reporter once for all the browser instances", () => {
    const { reporters } = configure({ uploadToArgos: true }, { projects: 3 });

    expect(reporters).toHaveLength(1);
    expect(reporters[0]).toBeInstanceOf(ArgosReporter);
  });

  it("adds the Argos reporter once for projects with a plugin each", () => {
    const { vitest, reporters } = configure({ uploadToArgos: true });
    configure({ uploadToArgos: true }, { vitest });

    expect(reporters).toHaveLength(1);
  });

  it("adds no reporter when not uploading to Argos", () => {
    const { reporters } = configure();

    expect(reporters).toHaveLength(0);
  });

  it.each([
    { testReport: undefined, expected: { name: "storybook" } },
    { testReport: true, expected: { name: "storybook" } },
    { testReport: { name: "ui" }, expected: { name: "ui" } },
    { testReport: false, expected: false },
  ])(
    "names the suite of a test report $testReport $expected",
    ({ testReport, expected }) => {
      const { reporters } = configure({ uploadToArgos: true, testReport });

      expect(reporters[0]?.config.testReport).toEqual(expected);
    },
  );

  it("leaves sharding to Vitest by default", () => {
    const { vitest } = configure({ uploadToArgos: true });

    expect(vitest.config.sequence.sequencer).toBe(UserSequencer);
  });

  describe("with `balancing`", () => {
    beforeEach(() => {
      planReporterShard.mockReset().mockResolvedValue([]);
      uploadReporterTestReport.mockReset().mockResolvedValue(undefined);
    });

    it("balances the shard and reports it as balanced", async () => {
      const { vitest } = configure({ balancing: true });
      await run(vitest);

      expect(planReporterShard).toHaveBeenCalledWith(
        expect.objectContaining({
          options: expect.objectContaining({
            testReport: { name: "storybook" },
          }),
          shard: { index: 2, total: 2 },
        }),
      );
      expect(uploadReporterTestReport).toHaveBeenCalledTimes(1);
      const [{ option, createReport }] =
        uploadReporterTestReport.mock.calls[0] ?? [];
      expect(option).toEqual({ name: "storybook" });
      expect(createReport("/repo").results.extra.argos).toMatchObject({
        balanced: true,
      });
    });

    it.each([
      { testReport: undefined, name: "storybook" },
      { testReport: { name: "unit" }, name: "unit" },
    ])(
      "shares the build and the test report of `@argos-ci/vitest`, named $name",
      async ({ testReport, name }) => {
        const vitest = createVitest();
        // The other plugin goes first, so its reporter is there already.
        const sdkPlugin = argosVitestSdkPlugin({
          root: "./screenshots",
          uploadToArgos: true,
          testReport,
        }) as any;
        sdkPlugin.configureVitest({
          vitest,
          project: { config: { root: "/nonexistent", setupFiles: [] } },
        });
        const { reporters } = configure(
          { uploadToArgos: true, balancing: true },
          { vitest },
        );
        expect(
          reporters.filter(({ config }) => config.uploadToArgos),
        ).toHaveLength(1);

        // Only the test report is of interest: no build is uploaded.
        for (const reporter of reporters) {
          vi.spyOn(reporter, "uploadBuild").mockResolvedValue();
        }
        await run(vitest);

        // The durations are those of the run the test report goes to.
        const [{ options }] = planReporterShard.mock.calls[0] ?? [];
        expect(options.testReport).toEqual({ name });
        expect(uploadReporterTestReport).toHaveBeenCalledTimes(1);
        const [{ option }] = uploadReporterTestReport.mock.calls[0] ?? [];
        expect(option).toEqual({ name });
      },
    );
  });
});
