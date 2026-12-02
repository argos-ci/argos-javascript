/**
 * Global set in the preview when its stories are rendered for an Argos
 * capture. `isArgos()` reads it.
 */
export const ARGOS_CAPTURE_GLOBAL = "__ARGOS_STORYBOOK_CAPTURE";

/**
 * Mark the preview as rendering stories for an Argos capture. Takes the global
 * name as an argument, so `page.evaluate` can run it in the page.
 */
export function markArgosCapture(name: string) {
  (globalThis as Record<string, unknown>)[name] = true;
}

/**
 * Check whether the story is rendered for an Argos capture, to turn off
 * animations, randomness or live data in screenshots. It is the Argos
 * equivalent of Chromatic's `isChromatic()`.
 *
 * It is `true` from the start of the story render when the Argos Vitest plugin
 * or the Storybook Test Runner (with `argosPreVisit` in its `preVisit` hook)
 * captures the story, and `false` everywhere else.
 *
 * Read it while the story renders (in a decorator, a loader or a component),
 * not when a module loads: the Test Runner loads the preview before Argos can
 * mark it.
 *
 * @example
 * // .storybook/preview.tsx
 * import { isArgos } from "@argos-ci/storybook";
 *
 * const preview: Preview = {
 *   decorators: [
 *     // Skip Framer Motion animations in Argos screenshots.
 *     (Story) => (
 *       <MotionConfig reducedMotion={isArgos() ? "always" : "user"}>
 *         <Story />
 *       </MotionConfig>
 *     ),
 *   ],
 * };
 */
export function isArgos(): boolean {
  return (globalThis as Record<string, unknown>)[ARGOS_CAPTURE_GLOBAL] === true;
}
