import bitrise from "./services/bitrise";
import buildkite from "./services/buildkite";
import heroku from "./services/heroku";
import githubActions from "./services/github-actions";
import circleci from "./services/circleci";
import travis from "./services/travis";
import gitlab from "./services/gitlab";
import git from "./services/git";
import type { CiEnvironment, Context } from "./types";
import { debug } from "../debug";

export type { CiEnvironment };
export { readCommitDetails } from "./git";

// List of services ordered by usage
// "git" must be the last one
const services = [
  heroku,
  githubActions,
  circleci,
  travis,
  buildkite,
  gitlab,
  bitrise,
  git,
];

/**
 * Create the context for the CI service detection.
 */
function createContext(): Context {
  return { env: process.env };
}

/**
 * Get the CI service that is currently running.
 */
function getCiService(context: Context) {
  return services.find((service) => service.detect(context));
}

/**
 * Get the merge base commit.
 */
export function getMergeBaseCommitSha(input: {
  base: string;
  head: string;
}): Promise<string | null> {
  const context = createContext();
  const service = getCiService(context);
  if (!service) {
    return Promise.resolve(null);
  }
  return service.getMergeBaseCommitSha(input, context);
}

/**
 * List the ancestor commits of a commit, closest first, up to `limit` commits.
 */
export function listAncestorCommits(input: {
  sha: string;
  limit: number;
}): Promise<string[]> {
  const context = createContext();
  const service = getCiService(context);
  if (!service) {
    return Promise.resolve([]);
  }
  return service.listAncestorCommits(input, context);
}
/**
 * Get the CI environment.
 */
export async function getCiEnvironment(): Promise<CiEnvironment | null> {
  const context = createContext();

  debug("Detecting CI environment");
  const service = getCiService(context);

  // Service matched
  if (service) {
    debug("Internal service matched", service.name);
    const variables = await service.config(context);
    const ciEnvironment = {
      name: service.name,
      key: service.key,
      ...variables,
    };
    debug("CI environment", ciEnvironment);
    return ciEnvironment;
  }

  debug("No CI service matched");
  return null;
}
