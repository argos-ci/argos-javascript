import { type TestRunnerConfig } from "@storybook/test-runner";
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

export default config;
