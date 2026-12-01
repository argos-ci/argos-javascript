import { THRESHOLD_MIGRATION_DOCS_URL } from "@argos-ci/util";

const WARNINGS = {
  env: `[Argos] ARGOS_THRESHOLD is no longer read. Set ARGOS_DIFF to a preset like "standard", or to custom detectors as JSON. Learn more: ${THRESHOLD_MIGRATION_DOCS_URL}`,
  metadata: `[Argos] Some screenshots were taken with the "threshold" option, which is no longer read. Update the Argos SDK that took them and use "diff" instead. Learn more: ${THRESHOLD_MIGRATION_DOCS_URL}`,
} as const;

type Source = keyof typeof WARNINGS;

/** Sources already warned about, so each warning shows once per process. */
const warnedSources = new Set<Source>();

function warn(source: Source) {
  if (warnedSources.has(source)) {
    return;
  }
  warnedSources.add(source);
  console.warn(WARNINGS[source]);
}

/**
 * Warn when `ARGOS_THRESHOLD` is set: `ARGOS_DIFF` replaced it, and a build
 * would otherwise be compared with other settings without a word.
 */
export function warnIfThresholdEnvSet(
  env: NodeJS.ProcessEnv = process.env,
): void {
  if (env.ARGOS_THRESHOLD) {
    warn("env");
  }
}

/**
 * Warn when a screenshot's metadata carries a `threshold`, written by an SDK
 * from before `diff` replaced it.
 */
export function warnIfMetadataHasThreshold(
  transient: object | null | undefined,
): void {
  if (transient && "threshold" in transient) {
    warn("metadata");
  }
}
