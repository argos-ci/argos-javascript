import type { ArgosAPISchema } from "@argos-ci/api-client";
import { createClient, throwAPIError } from "@argos-ci/api-client";
import { getConfigFromOptions } from "./config";
import { discoverSnapshots } from "./discovery";
import { optimizeScreenshot } from "./optimize";
import { hashFile } from "./hashing";
import { resolveArgosToken } from "./auth";
import {
  uploadFilesWithPresignedPost,
  type PresignedPostUploadInput,
} from "./s3";
import { debug } from "./debug";
import { chunkBySize, mapInChunks } from "./util/chunk";
import {
  assertNoThreshold,
  getPlaywrightTracePath,
  readMetadata,
  THRESHOLD_MIGRATION_DOCS_URL,
  type DiffConfig,
  type ScreenshotMetadata,
} from "@argos-ci/util";
import { getArgosCoreSDKIdentifier } from "./version";
import { getMergeBaseCommitSha, listAncestorCommits } from "./ci-environment";
import { resolveBaseline, PARENT_COMMITS_LIMIT } from "./find-reference-commit";
import { getSnapshotMimeType } from "./mime-type";
import { skip } from "./skip";
import { getBuildCommitDetails } from "./commit-details";
import { formatPreviewUrl, getPreviewUrlFormatter } from "./preview-url";
import { warnOnce } from "./util/warn-once";

/**
 * Size of the chunks used to process screenshots.
 * Limits concurrency to avoid memory pressure when handling many screenshots.
 */
const CHUNK_SIZE = 10;

/**
 * Maximum serialized size (in bytes) of the screenshots sent in a single
 * `updateBuild` request. Kept below the API request body size limit (3MB) to
 * leave room for the rest of the body (build metadata, etc.).
 */
const MAX_UPDATE_BUILD_SCREENSHOTS_BYTES = 2 * 1024 * 1024;

const PLAYWRIGHT_TRACE_CONTENT_TYPE = "application/zip";

type BuildMetadata = ArgosAPISchema.components["schemas"]["BuildMetadata"];
type CreateBuildResponse =
  ArgosAPISchema.operations["createBuild"]["responses"][201]["content"]["application/json"];
type CreateBuildUpload = CreateBuildResponse["screenshots"][number];

export interface UploadParameters {
  /**
   * Globs that match image file paths to upload.
   */
  files?: string[];

  /**
   * Root directory used to resolve image paths.
   * @default process.cwd()
   */
  root?: string;

  /**
   * Globs that match image file paths to exclude from upload.
   * @default ["**\/*.{png,jpg,jpeg}"]
   */
  ignore?: string[];

  /**
   * Base URL of the Argos API.
   * @default "https://api.argos-ci.com/v2/"
   */
  apiBaseUrl?: string;

  /**
   * Git commit SHA of the build.
   */
  commit?: string;

  /**
   * Git branch name of the build.
   */
  branch?: string;

  /**
   * Argos repository access token.
   */
  token?: string;

  /**
   * Argos project slug (`account/project`).
   * Required when the token is linked to several projects. Also used to
   * disambiguate tokenless authentication when multiple Argos projects are
   * linked to the same repository.
   * @default process.env.ARGOS_PROJECT
   */
  project?: string;

  /**
   * Pull request number associated with the build.
   */
  prNumber?: number;

  /**
   * Custom build name. Useful when triggering multiple Argos builds
   * for the same commit.
   */
  buildName?: string;

  /**
   * Build mode to use.
   * - "ci": Review the visual changes introduced by a feature branch and prevent regressions.
   * - "monitoring": Track visual changes outside the standard CI flow, either on a schedule or before a release.
   * @see https://argos-ci.com/docs/learn/platform-fundamentals/build-modes
   * @default "ci"
   */
  mode?: "ci" | "monitoring";

  /**
   * Parallel test suite configuration.
   * @default false
   */
  parallel?:
    | {
        /** Unique build identifier shared across parallel jobs. */
        nonce: string;
        /** Total number of parallel jobs, set to -1 to finalize manually. */
        total: number;
        /** Index of the current job (must start from 1). */
        index?: number;
      }
    | false;

  /**
   * Branch used as the baseline for screenshot comparison.
   */
  referenceBranch?: string;

  /**
   * Commit SHA used as the baseline for screenshot comparison.
   */
  referenceCommit?: string;

  /**
   * How screenshots are compared with their baseline, unless one sets its
   * own: a preset name or custom detectors. Without it, the project settings
   * apply, `"standard"` by default.
   * Can also be set with the `ARGOS_DIFF` environment variable.
   * @example "relaxed"
   * @example { detectors: [{ colorThreshold: 0.1, minDiffArea: "min(10px, 0.01%)" }] }
   * @see https://argos-ci.com/docs/learn/platform-fundamentals/how-argos-detects-visual-differences#diff-settings
   */
  diff?: DiffConfig;

  /**
   * Additional build metadata.
   */
  metadata?: BuildMetadata;

  /**
   * Preview URL configuration.
   * Can be a fixed base URL or a function to transform URLs dynamically.
   * @deprecated Report the deployment to Argos instead, with
   * `argos deploy --url <url>` or `deploy({ url })`. Argos links each
   * screenshot to the same page on it.
   * @see https://argos-ci.com/docs/learn/deployments
   */
  previewUrl?:
    | {
        baseUrl: string;
      }
    | ((url: string) => string);

  /**
   * Whether this build contains only a subset of screenshots.
   * This is useful when a build is created from an incomplete test suite where some tests are skipped.
   * @default false
   */
  subset?: boolean;

  /**
   * Pull request numbers aggregated by the merge queue build.
   * Providing this enables merge queue mode for the build.
   */
  mergeQueuePrNumbers?: number[];
}

interface Screenshot {
  hash: string;
  optimizedPath: string;
  metadata: ScreenshotMetadata | null;
  diff: DiffConfig | null;
  baseName: string | string[] | null;
  pwTrace: {
    path: string;
    hash: string;
  } | null;
  name: string;
  path: string;
}

/**
 * Upload screenshots to Argos.
 */
export async function upload(params: UploadParameters): Promise<{
  build: ArgosAPISchema.components["schemas"]["Build"];
  screenshots: Screenshot[];
}> {
  // Reporters pass their options through: a `threshold` left in one would
  // otherwise be dropped without a word.
  assertNoThreshold(params);
  const { token: _paramsToken, ...debugParams } = params;
  debug("Starting upload with params", debugParams);

  // Read config
  const [config, argosSdk] = await Promise.all([
    getConfigFromOptions(params),
    getArgosCoreSDKIdentifier(),
  ]);

  const authToken = await resolveArgosToken(config);

  const apiClient = createClient({
    baseUrl: config.apiBaseUrl,
    authToken,
  });

  if (config.skipped) {
    const { build } = await skip(params);
    return { build, screenshots: [] };
  }

  if (process.env.ARGOS_THRESHOLD) {
    warnOnce(
      `[Argos] ARGOS_THRESHOLD is no longer read. Set ARGOS_DIFF to a preset like "standard", or to custom detectors as JSON. Learn more: ${THRESHOLD_MIGRATION_DOCS_URL}`,
    );
  }

  const previewUrlFormatter = getPreviewUrlFormatter({
    option: params.previewUrl,
    baseUrl: config.previewBaseUrl,
  });

  const globs = params.files ?? ["**/*.{png,jpg,jpeg}"];
  const { token: _configToken, ...debugConfig } = config;
  debug("Using config and files", debugConfig, globs);

  // Collect snapshots
  const files = await discoverSnapshots(globs, {
    root: params.root,
    ignore: params.ignore,
  });

  debug("Found snapshots", files);

  // Optimize & compute hashes
  // Process files in chunks to limit the number of images decoded in memory
  // at the same time.
  const snapshots = await mapInChunks(files, CHUNK_SIZE, async (snapshot) => {
    const contentType = getSnapshotMimeType(snapshot.path);
    const [metadata, pwTracePath, optimizedPath] = await Promise.all([
      readMetadata(snapshot.path),
      getPlaywrightTracePath(snapshot.path),
      contentType.startsWith("image/")
        ? optimizeScreenshot(snapshot.path)
        : snapshot.path,
    ]);

    const [hash, pwTraceHash] = await Promise.all([
      hashFile(optimizedPath),
      pwTracePath ? hashFile(pwTracePath) : null,
    ]);

    const diff = metadata?.transient?.diff ?? null;
    if (metadata?.transient && "threshold" in metadata.transient) {
      // Written by an SDK from before `diff` replaced it.
      warnOnce(
        `[Argos] Some screenshots were taken with the "threshold" option, which is no longer read. Update the Argos SDK that took them and use "diff" instead. Learn more: ${THRESHOLD_MIGRATION_DOCS_URL}`,
      );
    }
    const baseName = metadata?.transient?.baseName ?? null;
    const parentName = metadata?.transient?.parentName ?? null;

    if (metadata) {
      delete metadata.transient;

      if (metadata.url && previewUrlFormatter) {
        metadata.previewUrl = formatPreviewUrl(
          metadata.url,
          previewUrlFormatter,
        );
      }
    }

    return {
      ...snapshot,
      hash,
      optimizedPath,
      metadata,
      diff,
      baseName,
      parentName,
      pwTrace:
        pwTracePath && pwTraceHash
          ? { path: pwTracePath, hash: pwTraceHash }
          : null,
      contentType,
    };
  });

  // Only sent when set: a token linked to a single project needs no more, and
  // one linked to several is rejected without it.
  const project = config.project ?? undefined;

  debug("Fetch project");
  const projectResponse = await apiClient.GET("/project", {
    params: { query: { project } },
  });
  if (projectResponse.error) {
    throwAPIError(projectResponse.error, projectResponse.response);
  }
  debug("Project fetched", projectResponse.data);

  const { defaultBaseBranch, hasRemoteContentAccess } = projectResponse.data;

  // List a commit followed by its ancestors, closest first, up to `limit`
  // commits. This matches the `parentCommits` API contract (the server drops the
  // first entry and searches the rest) and the candidate list for the baseline
  // API (where the commit itself can also be the baseline).
  const listCommits = async (sha: string, limit: number) => {
    const ancestors = await listAncestorCommits({ sha, limit: limit - 1 });
    return [sha, ...ancestors];
  };

  const { referenceCommit, parentCommits } = await (async (): Promise<{
    referenceCommit: string | null;
    parentCommits: string[] | null;
  }> => {
    // An explicitly configured reference commit wins. Its exact commit may not
    // have a baseline build, so we also send its parent commits as a fallback.
    if (config.referenceCommit) {
      debug("Found reference commit in config", config.referenceCommit);
      return {
        referenceCommit: config.referenceCommit,
        parentCommits: await listCommits(
          config.referenceCommit,
          PARENT_COMMITS_LIMIT,
        ),
      };
    }

    // With remote content access, the reference commit and parent commits are
    // resolved server-side from the Git Provider.
    if (hasRemoteContentAccess) {
      return { referenceCommit: null, parentCommits: null };
    }

    // Without remote content access, resolve the baseline from the merge base.
    const base =
      config.referenceBranch || config.prBaseBranch || defaultBaseBranch;
    return resolveBaseline({
      getMergeBase: () => getMergeBaseCommitSha({ base, head: config.branch }),
      listCommits,
      findBaseline: async (commits) => {
        const response = await apiClient.POST("/baseline", {
          body: {
            project,
            commits,
            name: config.buildName ?? undefined,
            mode: config.mode ?? undefined,
          },
        });
        if (response.error) {
          throwAPIError(response.error, response.response);
        }
        return response.data.baseline;
      },
    });
  })();

  // Read after resolving the baseline: on a GitHub Actions pull request, the
  // shallow checkout only has the pull request head once the test-merge
  // commit's parents are fetched.
  const commitDetails = getBuildCommitDetails(config);

  // Create build
  debug("Creating build");
  const pwTraceKeys: string[] = [];
  const screenshots: { key: string; contentType: string }[] = [];
  for (const snapshot of snapshots) {
    if (snapshot.pwTrace && !pwTraceKeys.includes(snapshot.pwTrace.hash)) {
      pwTraceKeys.push(snapshot.pwTrace.hash);
    }
    if (!screenshots.some((item) => item.key === snapshot.hash)) {
      screenshots.push({
        key: snapshot.hash,
        contentType: snapshot.contentType,
      });
    }
  }

  const createBuildResponse = await apiClient.POST("/builds", {
    body: {
      project,
      commit: config.commit,
      branch: config.branch,
      name: config.buildName,
      mode: config.mode,
      parallel: config.parallel,
      parallelNonce: config.parallelNonce,
      screenshots,
      pwTraceKeys,
      prNumber: config.prNumber,
      prHeadCommit: config.prHeadCommit,
      commitDetails,
      referenceBranch: config.referenceBranch,
      referenceCommit,
      parentCommits,
      argosSdk,
      ciProvider: config.ciProvider,
      runId: config.runId,
      runAttempt: config.runAttempt,
      mergeQueue: Boolean(config.mergeQueuePrNumbers),
      mergeQueuePrNumbers: config.mergeQueuePrNumbers,
      subset: config.subset,
    },
  });

  if (createBuildResponse.error) {
    throwAPIError(createBuildResponse.error, createBuildResponse.response);
  }

  const result = createBuildResponse.data;

  debug("Got uploads url", result);

  const uploadFiles = [
    ...result.screenshots.map((upload) => {
      const snapshot = snapshots.find((s) => s.hash === upload.key);
      if (!snapshot) {
        throw new Error(
          `Invariant: snapshot with hash ${upload.key} not found`,
        );
      }
      return createSecureUploadFileInput(upload, {
        path: snapshot.optimizedPath,
        contentType: snapshot.contentType,
      });
    }),
    ...(result.pwTraces?.map((upload) => {
      const snapshot = snapshots.find(
        (s) => s.pwTrace && s.pwTrace.hash === upload.key,
      );
      if (!snapshot || !snapshot.pwTrace) {
        throw new Error(`Invariant: trace with ${upload.key} not found`);
      }
      return createSecureUploadFileInput(upload, {
        path: snapshot.pwTrace.path,
        contentType: PLAYWRIGHT_TRACE_CONTENT_TYPE,
      });
    }) ?? []),
  ];

  await uploadFilesWithPresignedPost(uploadFiles);

  // Update build
  debug("Updating build");

  const screenshotInputs = snapshots.map((snapshot) => ({
    key: snapshot.hash,
    name: snapshot.name,
    metadata: snapshot.metadata,
    pwTraceKey: snapshot.pwTrace?.hash ?? null,
    diff: snapshot.diff ?? config.diff ?? null,
    baseName: snapshot.baseName,
    parentName: snapshot.parentName,
    contentType: snapshot.contentType,
  }));

  // Split the screenshots across several requests to stay under the API request
  // body size limit, since the metadata of a single screenshot can be large.
  const screenshotChunks = chunkBySize(
    screenshotInputs,
    MAX_UPDATE_BUILD_SCREENSHOTS_BYTES,
  );
  // Always send at least one request so a build with no screenshots is
  // finalized.
  if (screenshotChunks.length === 0) {
    screenshotChunks.push([]);
  }

  // A parallel shard with an index groups its requests into a single shard, so
  // only its last request is `final`. Without an index (manual finalization),
  // requests can't be grouped, so each is its own complete shard — that's fine
  // since the build is finalized manually.
  const groupsRequests = !config.parallel || config.parallelIndex != null;

  let build: ArgosAPISchema.components["schemas"]["Build"] | null = null;
  for (let index = 0; index < screenshotChunks.length; index++) {
    const isLast = index === screenshotChunks.length - 1;
    debug(`Updating build (request ${index + 1}/${screenshotChunks.length})`);
    const uploadBuildResponse = await apiClient.PUT("/builds/{buildId}", {
      params: {
        path: {
          buildId: result.build.id,
        },
      },
      body: {
        screenshots: screenshotChunks[index] ?? [],
        parallel: config.parallel,
        parallelTotal: config.parallelTotal,
        parallelIndex: config.parallelIndex,
        // The build/shard is finalized by its last request, which also carries
        // the build metadata. Ungrouped requests are each final on their own.
        final: groupsRequests ? isLast : true,
        metadata: isLast ? params.metadata : undefined,
      },
    });

    if (uploadBuildResponse.error) {
      throwAPIError(uploadBuildResponse.error, uploadBuildResponse.response);
    }

    if (isLast) {
      build = uploadBuildResponse.data.build;
    }
  }

  if (!build) {
    throw new Error("Invariant: the build was not updated");
  }

  return { build, screenshots: snapshots };
}

function createSecureUploadFileInput(
  upload: CreateBuildUpload,
  file: { path: string; contentType: string },
): PresignedPostUploadInput {
  if (!("postUrl" in upload)) {
    throw new Error(`Invariant: expected secure upload for ${upload.key}`);
  }

  return {
    url: upload.postUrl,
    fields: upload.fields,
    ...file,
  };
}
