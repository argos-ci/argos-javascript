import type { ArgosAPISchema } from "@argos-ci/api-client";
import type { DiffConfig } from "@argos-ci/core";

import { unwrap } from "./api";
import { fail } from "./cli-error";
import type { BuildTarget } from "./target";

export type DiffRerun = ArgosAPISchema.components["schemas"]["DiffRerun"];

/** How long Argos holds each request open while the rerun runs. */
const WAIT_SECONDS = "20";

/** Past the 10 minutes a rerun may run, with room for the queue. */
const MAX_WAIT_MS = 15 * 60 * 1000;

function checkIsSettled(rerun: DiffRerun): boolean {
  return rerun.status === "complete" || rerun.status === "error";
}

/**
 * Compare a build's snapshots again with other diff settings and wait for the
 * result. The same settings on the same build return the rerun Argos already
 * has, so running the command again costs nothing.
 */
export async function rerunDiff(
  target: BuildTarget,
  diff: DiffConfig,
): Promise<DiffRerun> {
  const { client, owner, project, buildNumber } = target;
  let rerun = unwrap(
    await client.POST(
      "/projects/{owner}/{project}/builds/{buildNumber}/diff-reruns",
      {
        params: {
          path: { owner, project, buildNumber },
          query: { wait: WAIT_SECONDS },
        },
        body: { diff },
      },
    ),
  );
  const deadline = Date.now() + MAX_WAIT_MS;
  while (!checkIsSettled(rerun)) {
    if (Date.now() > deadline) {
      fail(
        "The rerun is still running after 15 minutes. Run the same command later to get its result.",
      );
    }
    rerun = unwrap(
      await client.GET(
        "/projects/{owner}/{project}/builds/{buildNumber}/diff-reruns/{rerunId}",
        {
          params: {
            path: { owner, project, buildNumber, rerunId: rerun.id },
            query: { wait: WAIT_SECONDS },
          },
        },
      ),
    );
  }
  if (rerun.status === "error") {
    fail("The rerun failed. Run the same command again to retry it.");
  }
  return rerun;
}
