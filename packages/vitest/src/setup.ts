import { getTestReportName } from "@argos-ci/core";
import type { Vitest } from "vitest/node";
import { setupBalancing } from "./balancing";
import type { ArgosReporterConfig, ArgosVitestPluginOptions } from "./options";
import { ArgosReporter, getTestReportReporter } from "./reporter";

/**
 * Upload the run to Argos and balance its shards, as a plugin's options say.
 * The plugins call it for every project, each browser of `browser.instances`
 * included, and each project config may create a plugin of its own.
 */
export function setupReporter(
  vitest: Vitest,
  options: ArgosReporterConfig &
    Pick<ArgosVitestPluginOptions, "balancing"> & { root: string },
) {
  const { uploadToArgos = false, balancing = false, ...config } = options;
  // Balancing reads its durations from the test reports, so it uploads them
  // even when the build isn't uploaded.
  if (!uploadToArgos && !balancing) {
    return;
  }

  const added = vitest.config.reporters
    .filter((reporter) => reporter instanceof ArgosReporter)
    .map((reporter) => reporter.config);
  // Each directory is uploaded once, whatever the plugins that write to it.
  const uploadsBuild =
    uploadToArgos &&
    !added.some(
      ({ root, uploadToArgos }) =>
        root === config.root && uploadToArgos !== false,
    );
  // The run has one test report, but the suite name a plugin gives it must be
  // there to choose from: see `getTestReportReporter`.
  const offersTestReport =
    config.testReport !== false &&
    !added.some(
      ({ testReport }) =>
        testReport !== false &&
        getTestReportName(testReport) === getTestReportName(config.testReport),
    );
  if (uploadsBuild || offersTestReport) {
    vitest.config.reporters.push(
      new ArgosReporter({ ...config, uploadToArgos: uploadsBuild }),
    );
  }

  if (balancing) {
    setupBalancing(
      vitest,
      () => getTestReportReporter(vitest)?.config ?? { testReport: false },
    );
  }
}
