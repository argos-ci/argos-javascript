import { http, HttpResponse } from "msw";

type UpdateBuildParams = { buildId: string };
type UpdateBuildRequestBody = {
  screenshots: ({ key: string; name: string } & Record<string, unknown>)[];
  parallel?: boolean | null;
  parallelTotal?: number | null;
  final?: boolean | null;
  metadata?: unknown;
};
type UpdateBuildResponseBody = {
  build: {
    id: string;
    url: string;
  };
};
/** Every body sent to `PUT /builds/:buildId`, for tests to assert on. */
export const updateBuildRequests: UpdateBuildRequestBody[] = [];

export const updateBuild = http.put<
  UpdateBuildParams,
  UpdateBuildRequestBody,
  UpdateBuildResponseBody
>("https://api.argos-ci.dev/builds/:buildId", async ({ params, request }) => {
  updateBuildRequests.push(await request.json());
  const { buildId } = params;
  return HttpResponse.json({
    build: {
      id: buildId,
      url: `https://app.argos-ci.dev/builds/${buildId}`,
    },
  });
});
