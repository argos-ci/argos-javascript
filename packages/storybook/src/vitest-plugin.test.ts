import { describe, expect, it } from "vitest";
import { ArgosReporter } from "@argos-ci/vitest/plugin";
import { argosVitestPlugin } from "./vitest-plugin";

const USER_SETUP_FILE = "/project/.storybook/vitest.setup.ts";

class UserSequencer {}

/**
 * Run the plugin's `configureVitest` hook for `projects` projects of the same
 * sharded Vitest run, the way Vitest does for each browser of `browser.instances`.
 */
function configure(
  options: {
    uploadToArgos?: boolean;
    balancing?: boolean;
    projects?: number;
  } = {},
) {
  const { uploadToArgos = false, balancing, projects = 1 } = options;
  const plugin = argosVitestPlugin({ uploadToArgos, balancing }) as any;
  const vitest = {
    version: "5.1.2",
    config: {
      reporters: [] as unknown[],
      shard: { index: 1, count: 2 },
      sequence: { sequencer: UserSequencer },
    },
  };
  // Each project has its own setup files; all of them end up the same.
  let setupFiles: string[] = [];
  for (let index = 0; index < projects; index++) {
    setupFiles = [USER_SETUP_FILE];
    plugin.configureVitest({ vitest, project: { config: { setupFiles } } });
  }
  return {
    setupFiles,
    reporters: vitest.config.reporters,
    sequencer: vitest.config.sequence.sequencer,
  };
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
    const { reporters } = configure({ uploadToArgos: true, projects: 3 });

    expect(reporters).toHaveLength(1);
    expect(reporters[0]).toBeInstanceOf(ArgosReporter);
  });

  it("adds no reporter when not uploading to Argos", () => {
    const { reporters } = configure();

    expect(reporters).toHaveLength(0);
  });

  it("adds a reporter that uploads no build when balancing without uploading to Argos", () => {
    const { reporters } = configure({ balancing: true });

    expect(reporters).toEqual([
      expect.objectContaining({
        config: expect.objectContaining({ uploadToArgos: false }),
      }),
    ]);
  });

  it("shards by Argos durations with `balancing`", () => {
    expect(configure({ balancing: true }).sequencer).not.toBe(UserSequencer);
  });

  it("leaves sharding to Vitest by default", () => {
    expect(configure().sequencer).toBe(UserSequencer);
  });
});
