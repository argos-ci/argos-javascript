import type * as vitest from "vitest";
import type { ComposedStoryFn } from "storybook/internal/types";
import type { ArgosScreenshotOptions } from "./utils/screenshot";
import type { ArgosScreenshotCommandArgs } from "./vitest-plugin";
import type { ArgosAttachment } from "@argos-ci/playwright";
import type { StorybookGlobals } from "./utils/parameters";
import { hasPlay, mergeTags } from "./utils/storyMetadata";

export type { ArgosScreenshotOptions };

declare module "vitest/browser" {
  interface BrowserCommands {
    argosStorybookScreenshot: (
      ...args: ArgosScreenshotCommandArgs
    ) => Promise<ArgosAttachment[]>;
  }
}

/** The story each test runs, by test context. */
const stories = new WeakMap<object, ComposedStoryFn>();

/**
 * Remember the story `@storybook/addon-vitest` puts on the context of a test it
 * generated. Since Storybook 11.1.1, the addon deletes it once the story has
 * run, so it is gone when `afterEach` hooks run.
 */
function trackStory(ctx: object) {
  Object.defineProperty(ctx, "story", {
    // Lets the addon delete it, and a retry define it again.
    configurable: true,
    enumerable: true,
    get: () => stories.get(ctx),
    set: (story: ComposedStoryFn) => {
      stories.set(ctx, story);
    },
  });
}

function getStory(ctx: object): ComposedStoryFn | null {
  const story = stories.get(ctx);
  if (story) {
    return story;
  }
  return "story" in ctx ? (ctx.story as ComposedStoryFn) : null;
}

/**
 * Setup Argos hooks for Vitest.
 */
export function setupArgos(api: {
  afterEach: typeof vitest.afterEach;
  /** Required from Storybook 11.1.1 on. */
  beforeEach?: typeof vitest.beforeEach;
}) {
  api.beforeEach?.((ctx) => {
    trackStory(ctx);
  });

  api.afterEach(async (ctx) => {
    const story = getStory(ctx);

    if (!story) {
      throw new Error(
        `@argos-ci/storybook/vitest-plugin should be used with @storybook/addon-vitest/vitest-plugin`,
      );
    }

    // Load vitest/browser using dynamic import to avoid loading it in non-Vitest environments.
    const { server } = await import("vitest/browser");

    // Expose the Story as global to be able to re-render it.
    (globalThis as any).__ARGOS_STORYBOOK_STORY = story;

    // Take the screenshot.
    await server.commands.argosStorybookScreenshot({
      mode: "automatic",
      name: story.id,
      story: {
        id: story.id,
        tags: mergeTags(story.tags, story.parameters.tags),
        play: hasPlay(story),
        parameters: story.parameters,
        globals: story.globals,
      },
      test: {
        id: ctx.task.id,
        title: ctx.task.name,
        titlePath: [ctx.task.file.name, ctx.task.name],
        location: {
          line: ctx.task.location?.line ?? 1,
          column: ctx.task.location?.column ?? 1,
          file: ctx.task.file.filepath,
        },
      },
    });
  });
}

/**
 * Take an Argos screenshot of a story in Vitest.
 */
export async function argosScreenshot(
  story: {
    parameters: Record<string, any>;
    globals: StorybookGlobals | null;
    id: string;
    tags?: string[];
    play?: unknown;
  },
  name: string,
) {
  // Only run in Vitest.
  const isVitest = await checkIsVitestEnv();
  if (!isVitest) {
    return;
  }

  // Load vitest/browser using dynamic import to avoid loading it in non-Vitest environments.
  const { server } = await import("vitest/browser");
  await server.commands.argosStorybookScreenshot({
    mode: "manual",
    name: `${story.id}/${name}`,
    story: {
      id: story.id,
      tags: mergeTags(story.tags, story.parameters.tags),
      play: hasPlay(story),
      parameters: story.parameters,
      globals: story.globals,
    },
  });
}

/**
 * Check if we are running in a Vitest environment.
 */
async function checkIsVitestEnv(): Promise<boolean> {
  try {
    await import("vitest");
    return true;
  } catch {
    return false;
  }
}
