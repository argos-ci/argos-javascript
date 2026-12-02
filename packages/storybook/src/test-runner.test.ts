import { afterEach, describe, expect, it, vi } from "vitest";
import type { Page } from "playwright";
import { ARGOS_CAPTURE_GLOBAL, isArgos } from "./utils/capture";

vi.mock("@storybook/test-runner", () => ({
  getStoryContext: vi.fn(),
  waitForPageReady: vi.fn(),
}));

const { argosPreVisit } = await import("./test-runner");

/** A page whose scripts run in this process, as if it were the preview. */
const page = {
  evaluate: async <Arg>(fn: (arg: Arg) => unknown, arg: Arg) => fn(arg),
} as unknown as Page;

afterEach(() => {
  delete (globalThis as Record<string, unknown>)[ARGOS_CAPTURE_GLOBAL];
});

describe("argosPreVisit", () => {
  it("makes isArgos() true in the page", async () => {
    expect(isArgos()).toBe(false);

    await argosPreVisit(page);

    expect(isArgos()).toBe(true);
  });
});
