<p align="center">
  <a href="https://argos-ci.com/?utm_source=github&utm_medium=logo" target="_blank">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/argos-ci/argos/main/resources/logos/github-readme-logo-dark.png">
    <img alt="Argos" src="https://raw.githubusercontent.com/argos-ci/argos/main/resources/logos/github-readme-logo-light.png" width="360" height="70">
  </picture>
  </a>
</p>

<p align="center"><strong>The open source visual testing platform for teams and AI agents.</strong></p>

# Official Argos Storybook integration

[![npm version](https://img.shields.io/npm/v/@argos-ci/storybook.svg)](https://www.npmjs.com/package/@argos-ci/storybook)
[![npm dm](https://img.shields.io/npm/dm/@argos-ci/storybook.svg)](https://www.npmjs.com/package/@argos-ci/storybook)
[![npm dt](https://img.shields.io/npm/dt/@argos-ci/storybook.svg)](https://www.npmjs.com/package/@argos-ci/storybook)

Capture and review visual changes of your [Storybook](https://storybook.js.org/) stories with Argos. It runs your stories in a real browser and uploads a screenshot of each one to Argos in your CI.

Visit the [Storybook SDK documentation](https://argos-ci.com/docs/reference/storybook) for guides, the API reference, and more.

## Installation

```sh
npm install --save-dev @argos-ci/storybook
```

## Usage

The recommended way to run visual tests is with the [Storybook Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon). Register the Argos plugin in your Vitest config:

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import { argosVitestPlugin } from "@argos-ci/storybook/vitest-plugin";

export default defineConfig({
  plugins: [
    argosVitestPlugin({
      // Upload the screenshots to Argos only on CI.
      uploadToArgos: process.env.CI === "true",
    }),
  ],
});
```

A screenshot is captured for every story automatically. To capture additional screenshots (for example, at different steps of an interaction), call `argosScreenshot` inside a story's `play` function:

```ts
// Button.stories.tsx
import { argosScreenshot } from "@argos-ci/storybook/vitest";

export const Example: Story = {
  play: async (ctx) => {
    await argosScreenshot(ctx, "example");
  },
};
```

> Using the [Storybook Test Runner](https://storybook.js.org/docs/writing-tests/integrations/test-runner) instead? Import `argosScreenshot` from `@argos-ci/storybook/test-runner` and call it from the `postVisit` hook. See the [Test Runner quickstart](https://argos-ci.com/docs/quickstart/storybook-quickstart/storybook-test-runner-quickstart).

## Detect Argos captures

`isArgos()` tells whether a story is rendered for an Argos capture, so the preview or your components can turn off animations, randomness or live data. It replaces Chromatic's `isChromatic()`.

```tsx
// .storybook/preview.tsx
import { isArgos } from "@argos-ci/storybook";

const preview: Preview = {
  decorators: [
    // Skip Framer Motion animations in Argos screenshots.
    (Story) => (
      <MotionConfig reducedMotion={isArgos() ? "always" : "user"}>
        <Story />
      </MotionConfig>
    ),
  ],
};
```

Read it while the story renders (in a decorator, a loader or a component), not when a module loads. It is `true` in every story the Vitest plugin captures. With the Test Runner, also call `argosPreVisit` from the `preVisit` hook:

```ts
// .storybook/test-runner.ts
import {
  argosPreVisit,
  argosScreenshot,
} from "@argos-ci/storybook/test-runner";

const config: TestRunnerConfig = {
  async preVisit(page) {
    await argosPreVisit(page);
  },
  async postVisit(page, context) {
    await argosScreenshot(page, context);
  },
};
```

## Compatibility

`@argos-ci/storybook` supports Storybook 8 through 11, including the 11 pre-releases. Screenshots can be taken with the [Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon) (Storybook 9 or later, Vitest 4 or 5) or with the [Storybook Test Runner](https://storybook.js.org/docs/writing-tests/integrations/test-runner) (Storybook 8 or later).

## Links

- [Official SDK Docs](https://argos-ci.com/docs/reference/storybook)
- [Quickstart](https://argos-ci.com/docs/quickstart/storybook-quickstart)
- [Discord](https://argos-ci.com/discord)
