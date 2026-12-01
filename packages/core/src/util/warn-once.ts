/** Messages already shown, so each one shows once per process. */
const shown = new Set<string>();

/**
 * `console.warn` a message the first time it comes up in the process.
 */
export function warnOnce(message: string): void {
  if (shown.has(message)) {
    return;
  }
  shown.add(message);
  console.warn(message);
}
