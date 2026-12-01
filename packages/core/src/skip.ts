import type { ArgosAPISchema } from "@argos-ci/api-client";
import { createClient, throwAPIError } from "@argos-ci/api-client";
import { getConfigFromOptions } from "./config";
import { resolveArgosToken } from "./auth";
import { getArgosCoreSDKIdentifier } from "./version";
import { getBuildCommitDetails } from "./commit-details";
import type { UploadParameters } from "./upload";

type SkipParameters = Pick<
  UploadParameters,
  | "apiBaseUrl"
  | "commit"
  | "branch"
  | "token"
  | "project"
  | "prNumber"
  | "buildName"
  | "metadata"
>;

/**
 * Mark a build as skipped.
 */
export async function skip(
  params: SkipParameters,
): Promise<{ build: ArgosAPISchema.components["schemas"]["Build"] }> {
  const [config, argosSdk] = await Promise.all([
    getConfigFromOptions(params),
    getArgosCoreSDKIdentifier(),
  ]);

  const authToken = await resolveArgosToken(config);

  const apiClient = createClient({
    baseUrl: config.apiBaseUrl,
    authToken,
  });

  const createBuildResponse = await apiClient.POST("/builds", {
    body: {
      project: config.project ?? undefined,
      commit: config.commit,
      branch: config.branch,
      name: config.buildName,
      mode: config.mode,
      prNumber: config.prNumber,
      prHeadCommit: config.prHeadCommit,
      commitDetails: getBuildCommitDetails(config),
      referenceBranch: config.referenceBranch,
      referenceCommit: config.referenceCommit,
      argosSdk,
      ciProvider: config.ciProvider,
      runId: config.runId,
      runAttempt: config.runAttempt,
      skipped: true,
      screenshots: [],
      pwTraceKeys: [],
      parentCommits: [],
    },
  });

  if (createBuildResponse.error) {
    throwAPIError(createBuildResponse.error, createBuildResponse.response);
  }

  return { build: createBuildResponse.data.build };
}
