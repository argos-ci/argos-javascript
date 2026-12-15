import { vi } from "vitest";

/** Run as a Buildkite build, the simplest CI to describe with variables. */
export function stubCi() {
  vi.stubEnv("GITHUB_ACTIONS", "");
  vi.stubEnv("BUILDKITE", "true");
  vi.stubEnv("BUILDKITE_COMMIT", "f16f980bd17cccfa93a1ae7766727e67950773d0");
  vi.stubEnv("BUILDKITE_BRANCH", "main");
  vi.stubEnv("BUILDKITE_BUILD_ID", "build-1");
}
