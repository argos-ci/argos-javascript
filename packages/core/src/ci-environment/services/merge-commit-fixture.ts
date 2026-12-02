import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * A repository checked out on the merge commit a CI creates to run a pull
 * request — GitHub's test-merge commit, GitLab's merged results commit — for
 * the tests of the CI services.
 */
export type MergeCommitFixture = {
  /** Temporary directory holding the repository and its `origin` remote. */
  root: string;
  /** Run git in the repository and return its trimmed output. */
  git: (...args: string[]) => string;
  /** Commit `feature` branched off from — the merge base of `feature` and `main`. */
  forkSha: string;
  /** Tip of `main`, merged into the merge commit. */
  mainSha: string;
  /** Tip of `feature`, the pull request head. */
  featureSha: string;
  /** Merge commit: `feature` merged into the tip of `main`. */
  mergeSha: string;
  /** Restore the working directory and delete the repository. */
  cleanup: () => void;
};

/**
 * Create the repository and make it the working directory until `cleanup`.
 */
export function createMergeCommitFixture(): MergeCommitFixture {
  const cwd = process.cwd();
  const root = mkdtempSync(join(tmpdir(), "argos-merge-commit-test-"));
  const repoDir = join(root, "repo");
  const bareDir = join(root, "origin.git");
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", repoDir, ...args])
      .toString()
      .trim();

  execFileSync("git", ["init", "--bare", bareDir]);
  execFileSync("git", ["init", repoDir]);
  git("remote", "add", "origin", bareDir);
  git("config", "user.email", "test@argos-ci.com");
  git("config", "user.name", "Argos Test");

  // `main` has two commits, `feature` branches off it with one commit, then
  // `main` moves forward — the base branch changes the pull request does not
  // contain yet.
  git("commit", "--allow-empty", "-m", "base 0");
  git("commit", "--allow-empty", "-m", "base 1");
  git("branch", "-M", "main");
  const forkSha = git("rev-parse", "HEAD");
  git("checkout", "-b", "feature");
  git("commit", "--allow-empty", "-m", "feature 1");
  const featureSha = git("rev-parse", "HEAD");
  git("checkout", "main");
  git("commit", "--allow-empty", "-m", "base 2");
  const mainSha = git("rev-parse", "HEAD");
  git("push", "origin", "main", "feature");

  // What the CI checks out: `feature` merged into the tip of `main`, in
  // detached HEAD.
  git("checkout", "--detach", mainSha);
  git("merge", "--no-ff", "-m", "Merge feature into main", featureSha);
  const mergeSha = git("rev-parse", "HEAD");

  process.chdir(repoDir);

  return {
    root,
    git,
    forkSha,
    mainSha,
    featureSha,
    mergeSha,
    cleanup: () => {
      process.chdir(cwd);
      rmSync(root, { recursive: true, force: true });
    },
  };
}
