import { readCommitDetails } from "./ci-environment";
import type { Config } from "./config";
import { debug } from "./debug";

/**
 * The title and author of the commit a build shows in notifications, read from
 * the local history, or `undefined` when the commit is not in it.
 *
 * The API rejects any commit but `prHeadCommit`, or `commit` when there is
 * none.
 */
export function getBuildCommitDetails(
  config: Pick<Config, "commit" | "prHeadCommit">,
) {
  const sha = config.prHeadCommit ?? config.commit;
  const details = readCommitDetails(sha);
  debug("Commit details", sha, details);
  return details ? { sha, ...details } : undefined;
}
