import React from "react";
import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { isArgos } from "../src";

/**
 * Show what `isArgos()` returned when the story rendered.
 */
function CaptureStatus() {
  return <p>{isArgos() ? "Rendered for Argos" : "Not rendered for Argos"}</p>;
}

/**
 * `isArgos()` must be `true` from the start of the render in both the Vitest
 * plugin and the Test Runner (with `argosPreVisit`) captures. The play function
 * fails the test otherwise, so this story fails when opened in Storybook.
 */
const meta = {
  title: "Repro/IsArgos",
  component: CaptureStatus,
  parameters: {
    argos: { modes: null },
  },
} satisfies Meta<typeof CaptureStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RenderedForArgos: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Rendered for Argos")).toBeVisible();
  },
};
