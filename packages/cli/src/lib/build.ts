import type { ArgosAPISchema } from "@argos-ci/api-client";
import type { MetricsPeriod } from "../options";
import { unwrap } from "./api";
import { fetchPages } from "./pagination";
import type { BuildTarget } from "./target";

export type Build = ArgosAPISchema.components["schemas"]["Build"];
export type SnapshotDiff = ArgosAPISchema.components["schemas"]["SnapshotDiff"];
export type BuildSummary = ArgosAPISchema.components["schemas"]["BuildSummary"];

const PER_PAGE = 100;

/** Largest page of groups the summary of a build serves. */
const MAX_SUMMARY_GROUPS_PER_PAGE = 50;

/** Whether Argos is still processing the build, so its diffs are not final. */
export function isBuildPending(build: Pick<Build, "status">): boolean {
  return build.status === "pending" || build.status === "progress";
}

export async function fetchBuild(target: BuildTarget): Promise<Build> {
  const { client, owner, project, buildNumber } = target;
  return unwrap(
    await client.GET("/projects/{owner}/{project}/builds/{buildNumber}", {
      params: { path: { owner, project, buildNumber } },
    }),
  );
}

/** Fetch the summary of a build, with its `limit` first groups of changes. */
export async function fetchBuildSummary(
  target: BuildTarget,
  { limit }: { limit: number },
): Promise<BuildSummary> {
  const { client, owner, project, buildNumber } = target;
  const pages: BuildSummary[] = [];
  const groups = await fetchPages(
    limit,
    async (query) => {
      const page = unwrap(
        await client.GET(
          "/projects/{owner}/{project}/builds/{buildNumber}/summary",
          { params: { path: { owner, project, buildNumber }, query } },
        ),
      );
      pages.push(page);
      return { results: page.groups, pageInfo: page.pageInfo };
    },
    { maxPerPage: MAX_SUMMARY_GROUPS_PER_PAGE },
  );
  const [summary] = pages;
  if (!summary) {
    throw new Error("The summary of a build was fetched without a page");
  }
  return {
    ...summary,
    groups,
    pageInfo: { ...summary.pageInfo, perPage: limit },
  };
}

/** Fetch every diff of a build, following pagination. */
export async function fetchAllDiffs(
  target: BuildTarget,
  options: { needsReview?: boolean; metricsPeriod?: MetricsPeriod } = {},
): Promise<SnapshotDiff[]> {
  const { client, owner, project, buildNumber } = target;
  const results: SnapshotDiff[] = [];
  for (let page = 1; ; page++) {
    const data = unwrap(
      await client.GET(
        "/projects/{owner}/{project}/builds/{buildNumber}/diffs",
        {
          params: {
            path: { owner, project, buildNumber },
            query: {
              page: String(page),
              perPage: String(PER_PAGE),
              ...(options.metricsPeriod
                ? { metricsPeriod: options.metricsPeriod }
                : {}),
              ...(options.needsReview ? { needsReview: "true" } : {}),
            },
          },
        },
      ),
    );
    results.push(...data.results);
    if (results.length >= data.pageInfo.total || data.results.length === 0) {
      break;
    }
  }
  return results;
}
