import type { ArgosAPIClient } from "@argos-ci/api-client";
import { getAccessToken } from "../auth";
import { createApiClient, unwrap } from "./api";
import {
  parseBuildReferenceOrFail,
  type BuildReference,
} from "./build-reference";
import { fail } from "./cli-error";
import { parseProjectPathOrFail, type ProjectPath } from "./project";

/**
 * Authentication mode for a build-scoped command:
 *
 * - `project`: read-only build data. Accepts a project token or a personal
 *   access token (`--token` / `ARGOS_TOKEN` / `argos login`); the project path
 *   is resolved from the `/project` endpoint when not provided in the reference
 *   or via `--project`.
 * - `user`: actions taken as a person, a review say. Requires a personal access token
 *   (`--token` / `ARGOS_TOKEN` / `argos login`); the project path must come from
 *   the build URL or `--project`.
 */
export type AuthMode = "project" | "user";

export type TargetOptions = {
  token?: string | undefined;
  project?: string | undefined;
};

export type AccountTargetOptions = {
  token?: string | undefined;
  account?: string | undefined;
};

/** A resolved build, ready to drive API calls. */
export type BuildTarget = ProjectPath & {
  client: ArgosAPIClient;
  /** Build number as a string, ready to use as a path parameter. */
  buildNumber: string;
};

/** A resolved project, ready to drive project-scoped API calls. */
export type ProjectTarget = ProjectPath & {
  client: ArgosAPIClient;
};

/** A resolved account, ready to drive account-scoped API calls. */
export type AccountTarget = {
  client: ArgosAPIClient;
  accountSlug: string;
};

/**
 * Resolve the API token if there is one, preferring an explicit token
 * (`--token` / `ARGOS_TOKEN`) over the one stored by `argos login`.
 *
 * Returns `undefined` rather than failing, for the commands that have another way
 * in: `media upload` falls back to CI tokenless authentication, which needs to be
 * reached with no token in hand.
 */
export async function resolveOptionalToken(options: {
  token?: string | undefined;
}): Promise<string | undefined> {
  return (
    options.token ||
    process.env["ARGOS_TOKEN"] ||
    (await getAccessToken()) ||
    undefined
  );
}

/**
 * Resolve the API token, preferring an explicit token (`--token` /
 * `ARGOS_TOKEN`) over the one stored by `argos login`.
 */
export async function resolveToken(options: {
  token?: string | undefined;
}): Promise<string> {
  const token = await resolveOptionalToken(options);
  if (!token) {
    fail(
      "No Argos token found. Use --token, set ARGOS_TOKEN, or run `argos login`.",
    );
  }
  return token;
}

/**
 * The project named by `--project` or the `ARGOS_PROJECT` environment variable,
 * or `null` when neither is set. Aborts on a value that is not `owner/project`.
 */
export function resolveProjectPath(options: {
  project?: string | undefined;
}): ProjectPath | null {
  const slug = options.project || process.env["ARGOS_PROJECT"];
  return slug ? parseProjectPathOrFail(slug) : null;
}

function explicitProjectPath(
  reference: BuildReference,
  options: TargetOptions,
): ProjectPath | null {
  if (reference.owner && reference.project) {
    return { owner: reference.owner, project: reference.project };
  }
  return resolveProjectPath(options);
}

/**
 * Resolve a build reference into a ready-to-use {@link BuildTarget}: an
 * authenticated client and the `owner`, `project` and `buildNumber` needed by
 * every build-scoped endpoint.
 */
export async function resolveBuildTarget(
  reference: string,
  options: TargetOptions,
  { auth }: { auth: AuthMode },
): Promise<BuildTarget> {
  const parsed = parseBuildReferenceOrFail(reference);
  const buildNumber = String(parsed.buildNumber);
  const client = createApiClient(await resolveToken(options));

  if (auth === "user") {
    const projectPath = explicitProjectPath(parsed, options);
    if (!projectPath) {
      fail(
        "--project <owner/project> is required for build-number references.",
      );
    }
    return { client, ...projectPath, buildNumber };
  }

  const projectPath = explicitProjectPath(parsed, options);
  if (projectPath) {
    return { client, ...projectPath, buildNumber };
  }

  // Fall back to the token's own project.
  const project = unwrap(await client.GET("/project"));
  return {
    client,
    owner: project.account.slug,
    project: project.name,
    buildNumber,
  };
}

/**
 * Resolve a project-scoped command target: an authenticated client and the
 * `owner`/`project` pair every project endpoint needs. The project path comes
 * from `--project owner/project` or the `ARGOS_PROJECT` environment variable.
 *
 * With `auth: "project"` a missing project path falls back to the token's own
 * project, the way {@link resolveBuildTarget} does — that only resolves for a
 * project token, so read-only commands work out of the box in CI. `auth: "user"`
 * requires the path, since a personal access token is not bound to a project.
 */
export async function resolveProjectTarget(
  options: TargetOptions,
  { auth }: { auth: AuthMode },
): Promise<ProjectTarget> {
  const client = createApiClient(await resolveToken(options));
  const projectPath = resolveProjectPath(options);
  if (projectPath) {
    return { client, ...projectPath };
  }
  if (auth === "user") {
    fail(
      "--project <owner/project> is required. Pass it or set ARGOS_PROJECT.",
    );
  }
  const project = unwrap(await client.GET("/project"));
  return { client, owner: project.account.slug, project: project.name };
}

/**
 * Resolve an account-scoped command target: an authenticated client and the
 * account slug, taken from `--account <slug>` or the `ARGOS_ACCOUNT`
 * environment variable. Account endpoints all act as a user, so the token must
 * be a personal access token scoped to that account.
 */
export async function resolveAccountTarget(
  options: AccountTargetOptions,
): Promise<AccountTarget> {
  const accountSlug = options.account || process.env["ARGOS_ACCOUNT"];
  if (!accountSlug) {
    fail("An account is required. Use --account <slug> or set ARGOS_ACCOUNT.");
  }
  const client = createApiClient(await resolveToken(options));
  return { client, accountSlug };
}
