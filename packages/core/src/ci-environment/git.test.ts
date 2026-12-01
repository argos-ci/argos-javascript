import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  branch,
  getCommitParents,
  getMergeBaseCommitSha,
  getRepositoryURL,
  head,
  listAncestorCommits,
  readCommitDetails,
} from "./git";

describe("#head", () => {
  it("returns the current commit", () => {
    expect(head()).toMatch(/^[0-9a-f]{40}$/);
  });
});

// These tests are just examples to run locally
// Hard to make it work reliably in CI

describe.skip("#branch", () => {
  it("returns the current branch", () => {
    expect(branch()).toBe("main");
  });
});

describe.skip("#getRepositoryURL", () => {
  it("returns the repository URL", () => {
    expect(getRepositoryURL()).toBe(
      "git@github.com:argos-ci/argos-javascript.git",
    );
  });
});

describe("injection through the branch or commit of the CI environment", () => {
  let cwd: string;
  let root: string;
  let repoDir: string;
  let markerFile: string;
  /** SHA of the tip of `main`, pushed to origin. */
  let mainSha: string;
  let warn: ReturnType<typeof vi.spyOn>;

  const git = (...args: string[]) =>
    execFileSync("git", ["-C", repoDir, ...args])
      .toString()
      .trim();

  beforeEach(() => {
    cwd = process.cwd();
    root = mkdtempSync(join(tmpdir(), "argos-git-injection-test-"));
    repoDir = join(root, "repo");
    markerFile = join(root, "pwned");

    // A bare repo acts as the "origin" remote so that git fetch has a
    // reachable target. A local path goes through git's file transport, which
    // runs `--upload-pack` through a shell like the ssh transport does.
    const bareDir = join(root, "origin.git");
    execFileSync("git", ["init", "--bare", bareDir]);
    execFileSync("git", ["init", repoDir]);
    git("remote", "add", "origin", bareDir);
    git("config", "user.email", "test@argos-ci.com");
    git("config", "user.name", "Argos Test");
    git("commit", "--allow-empty", "-m", "initial");
    git("branch", "-M", "main");
    git("push", "origin", "main");
    mainSha = git("rev-parse", "HEAD");

    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    process.chdir(repoDir);
  });

  afterEach(() => {
    process.chdir(cwd);
    warn.mockRestore();
    rmSync(root, { recursive: true, force: true });
  });

  /**
   * Mirrors the GHSA-v58q-fvq4-9vh4 PoC: a ref name starting with a dash is
   * accepted by `git check-ref-format` and can be pushed, but once in a
   * positional argument git parses it as an option. `--upload-pack` makes git
   * run the given program through a shell on ssh:// and file:// origins.
   */
  const getOptionInjection = () =>
    `--upload-pack=touch\${IFS}${markerFile};true`;

  it("does not execute shell metacharacters in the branch name", async () => {
    // Mirrors the GHSA-4x45-gxvp-6283 PoC: a ref containing $() command
    // substitution must be passed to git as a literal argument, never
    // evaluated by a shell.
    const malicious = `main$(touch ${markerFile})`;

    // git will fail because the ref does not exist; that's expected. What
    // matters is that the injected `touch` never runs.
    try {
      await getMergeBaseCommitSha({ base: malicious, head: malicious });
    } catch {
      // Ignore the git failure.
    }

    expect(existsSync(markerFile)).toBe(false);
  });

  it("does not let a branch name starting with a dash inject a git option", async () => {
    const malicious = getOptionInjection();

    const sha = await getMergeBaseCommitSha({ base: "main", head: malicious });

    expect(existsSync(markerFile)).toBe(false);
    // The ref exists neither on origin nor locally.
    expect(sha).toBe(null);
  });

  it("does not let a reference commit starting with a dash inject a git option", async () => {
    const malicious = getOptionInjection();

    const ancestors = await listAncestorCommits({ sha: malicious, limit: 10 });

    expect(existsSync(markerFile)).toBe(false);
    expect(ancestors).toEqual([]);
  });

  it("does not let a commit starting with a dash inject a git option", async () => {
    const malicious = getOptionInjection();

    const parents = await getCommitParents(malicious);

    expect(existsSync(markerFile)).toBe(false);
    expect(parents).toBe(null);
  });

  it("does not let a commit starting with a dash inject a git log option", () => {
    // `git log --output=<file>` writes the log to the file.
    const details = readCommitDetails(`--output=${markerFile}`);

    expect(existsSync(markerFile)).toBe(false);
    expect(details).toBe(null);
  });

  it("fetches a branch whose name starts with a dash as a ref", async () => {
    // `git branch` refuses such a name but `git push` accepts it as a refspec
    // destination, so it can reach the CI environment. It is only on origin:
    // the local history has no ref to fall back to.
    git("checkout", "-q", "-b", "tmp");
    git("commit", "--allow-empty", "-m", "dashed commit");
    const dashedSha = git("rev-parse", "HEAD");
    git("push", "origin", "tmp:refs/heads/-dashed");
    git("checkout", "-q", "main");
    git("branch", "-D", "tmp");

    const sha = await getMergeBaseCommitSha({ base: "main", head: "-dashed" });

    expect(sha).toBe(mainSha);
    expect(git("rev-parse", "--verify", "argos/-dashed")).toBe(dashedSha);
    expect(warn).not.toHaveBeenCalled();
  });
});

describe("#getMergeBaseCommitSha (refs missing on origin)", () => {
  let cwd: string;
  let root: string;
  let repoDir: string;
  /** SHA of the tip of `main`, pushed to origin — the expected merge base. */
  let mainSha: string;
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    cwd = process.cwd();
    root = mkdtempSync(join(tmpdir(), "argos-git-missing-ref-test-"));
    repoDir = join(root, "repo");

    const bareDir = join(root, "origin.git");
    execFileSync("git", ["init", "--bare", bareDir]);
    execFileSync("git", ["init", repoDir]);
    const git = (...args: string[]) =>
      execFileSync("git", ["-C", repoDir, ...args]);
    git("remote", "add", "origin", bareDir);
    git("config", "user.email", "test@argos-ci.com");
    git("config", "user.name", "Argos Test");

    // `main` has two commits and is pushed to origin.
    git("commit", "--allow-empty", "-m", "commit 0");
    git("commit", "--allow-empty", "-m", "commit 1");
    git("branch", "-M", "main");
    git("push", "origin", "main");
    mainSha = git("rev-parse", "HEAD").toString().trim();

    // `feature` branches off `main` with one commit, and is NOT pushed —
    // the state of a first local run on a feature branch.
    git("checkout", "-b", "feature");
    git("commit", "--allow-empty", "-m", "feature commit");

    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    process.chdir(repoDir);
  });

  afterEach(() => {
    process.chdir(cwd);
    warn.mockRestore();
    rmSync(root, { recursive: true, force: true });
  });

  it("falls back to the local ref when the head branch is not on origin", async () => {
    const sha = await getMergeBaseCommitSha({ base: "main", head: "feature" });
    expect(sha).toBe(mainSha);
    // A branch not pushed yet is expected: no warning.
    expect(warn).not.toHaveBeenCalled();
  });

  it("returns null when the head ref exists neither on origin nor locally", async () => {
    const sha = await getMergeBaseCommitSha({ base: "main", head: "ghost" });
    expect(sha).toBe(null);
    expect(warn).not.toHaveBeenCalled();
  });

  it("returns null when the base ref exists neither on origin nor locally", async () => {
    const sha = await getMergeBaseCommitSha({ base: "ghost", head: "main" });
    expect(sha).toBe(null);
  });

  it("falls back to the local history and warns when origin is unreachable", async () => {
    execFileSync("git", [
      "-C",
      repoDir,
      "remote",
      "set-url",
      "origin",
      join(root, "nonexistent.git"),
    ]);
    const sha = await getMergeBaseCommitSha({ base: "main", head: "feature" });
    expect(sha).toBe(mainSha);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('failed to fetch "feature"'),
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('failed to fetch "main"'),
    );
  });
});

describe("#listAncestorCommits", () => {
  let cwd: string;
  let root: string;
  let repoDir: string;
  // Commit SHAs ordered from the oldest (first) to the newest (head).
  let shas: string[];
  let firstSha: string;
  let headSha: string;

  beforeEach(() => {
    cwd = process.cwd();
    root = mkdtempSync(join(tmpdir(), "argos-git-ancestors-test-"));
    repoDir = join(root, "repo");

    const bareDir = join(root, "origin.git");
    execFileSync("git", ["init", "--bare", bareDir]);
    execFileSync("git", ["init", repoDir]);
    const git = (...args: string[]) =>
      execFileSync("git", ["-C", repoDir, ...args]);
    git("remote", "add", "origin", bareDir);
    git("config", "user.email", "test@argos-ci.com");
    git("config", "user.name", "Argos Test");

    // Create a linear history of 5 commits.
    shas = [];
    for (let i = 0; i < 5; i++) {
      git("commit", "--allow-empty", "-m", `commit ${i}`);
      shas.push(git("rev-parse", "HEAD").toString().trim());
    }
    firstSha = shas[0] as string;
    headSha = shas[shas.length - 1] as string;
    git("branch", "-M", "main");
    git("push", "origin", "main");

    process.chdir(repoDir);
  });

  afterEach(() => {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  });

  it("lists ancestors closest first, excluding the commit itself", async () => {
    const ancestors = await listAncestorCommits({ sha: headSha, limit: 10 });
    // All commits but the head, ordered from the closest to the furthest.
    expect(ancestors).toEqual([...shas].reverse().slice(1));
  });

  it("limits the number of ancestors returned", async () => {
    const ancestors = await listAncestorCommits({ sha: headSha, limit: 2 });
    expect(ancestors).toEqual([...shas].reverse().slice(1, 3));
  });

  it("returns an empty array when the commit has no ancestor", async () => {
    const ancestors = await listAncestorCommits({ sha: firstSha, limit: 10 });
    expect(ancestors).toEqual([]);
  });
});

describe("#getMergeBaseCommitSha (lock contention)", () => {
  let cwd: string;
  let root: string;
  let repoDir: string;
  let lockFile: string;

  beforeEach(() => {
    cwd = process.cwd();
    root = mkdtempSync(join(tmpdir(), "argos-git-lock-test-"));
    repoDir = join(root, "repo");
    lockFile = join(repoDir, ".git", "shallow.lock");

    const bareDir = join(root, "origin.git");
    execFileSync("git", ["init", "--bare", bareDir]);
    execFileSync("git", ["init", repoDir]);
    const git = (...args: string[]) =>
      execFileSync("git", ["-C", repoDir, ...args]);
    git("remote", "add", "origin", bareDir);
    git("config", "user.email", "test@argos-ci.com");
    git("config", "user.name", "Argos Test");
    git("commit", "--allow-empty", "-m", "initial");
    git("branch", "-M", "main");
    git("push", "origin", "main");

    process.chdir(repoDir);
  });

  afterEach(() => {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  });

  it("retries and recovers once the lock is released", async () => {
    // Simulate a concurrent git process holding the shallow lock.
    writeFileSync(lockFile, "");

    // Release the lock shortly after, while gitFetch is retrying.
    const timer = setTimeout(() => rmSync(lockFile, { force: true }), 700);

    try {
      const sha = await getMergeBaseCommitSha({ base: "main", head: "main" });
      expect(sha).toMatch(/^[0-9a-f]{40}$/);
      expect(existsSync(lockFile)).toBe(false);
    } finally {
      clearTimeout(timer);
    }
  });
});

describe("#getCommitParents", () => {
  let cwd: string;
  let root: string;
  let repoDir: string;
  let bareDir: string;
  let rootCommitSha: string;
  let mainSha: string;
  let featureSha: string;
  let mergeSha: string;

  beforeEach(() => {
    cwd = process.cwd();
    root = mkdtempSync(join(tmpdir(), "argos-git-parents-test-"));
    repoDir = join(root, "repo");

    bareDir = join(root, "origin.git");
    execFileSync("git", ["init", "--bare", bareDir]);
    // Allow fetching a commit by SHA, as GitHub does.
    execFileSync("git", [
      "-C",
      bareDir,
      "config",
      "uploadpack.allowAnySHA1InWant",
      "true",
    ]);
    execFileSync("git", ["init", repoDir]);
    const git = (...args: string[]) =>
      execFileSync("git", ["-C", repoDir, ...args])
        .toString()
        .trim();
    git("remote", "add", "origin", bareDir);
    git("config", "user.email", "test@argos-ci.com");
    git("config", "user.name", "Argos Test");

    git("commit", "--allow-empty", "-m", "root");
    git("branch", "-M", "main");
    rootCommitSha = git("rev-parse", "HEAD");
    git("checkout", "-b", "feature");
    git("commit", "--allow-empty", "-m", "feature 1");
    featureSha = git("rev-parse", "HEAD");
    git("checkout", "main");
    git("commit", "--allow-empty", "-m", "main 1");
    mainSha = git("rev-parse", "HEAD");
    git("merge", "--no-ff", "-m", "merge feature", featureSha);
    mergeSha = git("rev-parse", "HEAD");
    git("push", "origin", "main");

    process.chdir(repoDir);
  });

  afterEach(() => {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  });

  it("returns the parents of a merge commit, first parent first", async () => {
    await expect(getCommitParents(mergeSha)).resolves.toEqual([
      mainSha,
      featureSha,
    ]);
  });

  it("returns an empty array for a root commit", async () => {
    await expect(getCommitParents(rootCommitSha)).resolves.toEqual([]);
  });

  it("returns null for an unknown commit", async () => {
    await expect(getCommitParents("f".repeat(40))).resolves.toBe(null);
  });

  it("deepens a shallow history to read the parents", async () => {
    // The state of a CI checkout: a shallow clone where git hides the parents
    // of the commits at the boundary of the history.
    // "--depth" implies "--single-branch", so the branch is named explicitly:
    // it would otherwise be read from the remote HEAD, which points to another
    // branch when git defaults to "master" for new repositories.
    const shallowDir = join(root, "shallow");
    execFileSync("git", [
      "clone",
      "--depth=1",
      "--branch",
      "main",
      `file://${bareDir}`,
      shallowDir,
    ]);
    const shallowGit = (...args: string[]) =>
      execFileSync("git", ["-C", shallowDir, ...args])
        .toString()
        .trim();
    process.chdir(shallowDir);

    // The commit is there, but its parents are not…
    expect(shallowGit("rev-parse", "HEAD")).toBe(mergeSha);
    expect(shallowGit("rev-list", "--parents", "-n", "1", mergeSha, "--")).toBe(
      mergeSha,
    );

    // … until they are fetched.
    await expect(getCommitParents(mergeSha)).resolves.toEqual([
      mainSha,
      featureSha,
    ]);
  });
});

describe("#readCommitDetails", () => {
  let cwd: string;
  let root: string;
  let repoDir: string;
  let bareDir: string;

  const git = (...args: string[]) =>
    execFileSync("git", ["-C", repoDir, ...args])
      .toString()
      .trim();

  beforeEach(() => {
    cwd = process.cwd();
    root = mkdtempSync(join(tmpdir(), "argos-git-details-test-"));
    repoDir = join(root, "repo");

    bareDir = join(root, "origin.git");
    execFileSync("git", ["init", "--bare", bareDir]);
    // Serve partial clones and commits by SHA, as GitHub does.
    execFileSync("git", [
      "-C",
      bareDir,
      "config",
      "uploadpack.allowFilter",
      "true",
    ]);
    execFileSync("git", [
      "-C",
      bareDir,
      "config",
      "uploadpack.allowAnySHA1InWant",
      "true",
    ]);
    execFileSync("git", ["init", repoDir]);
    git("remote", "add", "origin", bareDir);
    git("config", "user.email", "test@argos-ci.com");
    git("config", "user.name", "Argos Test");

    process.chdir(repoDir);
  });

  afterEach(() => {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  });

  it.each([
    {
      name: "a message with a body",
      message: "feat: add a button\n\nIt submits the form.",
      author: "Argos Test",
      email: "test@argos-ci.com",
      expected: {
        title: "feat: add a button",
        authorName: "Argos Test",
        authorEmail: "test@argos-ci.com",
      },
    },
    {
      name: "a first paragraph on several lines",
      message: "fix the header\nand the footer",
      author: "Argos Test",
      email: "test@argos-ci.com",
      expected: {
        title: "fix the header",
        authorName: "Argos Test",
        authorEmail: "test@argos-ci.com",
      },
    },
    {
      name: "non-ASCII text",
      message: "fix: café ☕",
      author: "Zoë Ñandú",
      email: "zoë@exämple.com",
      expected: {
        title: "fix: café ☕",
        authorName: "Zoë Ñandú",
        authorEmail: "zoë@exämple.com",
      },
    },
    {
      name: "an empty message",
      message: "",
      author: "Argos Test",
      email: "test@argos-ci.com",
      expected: {
        title: "",
        authorName: "Argos Test",
        authorEmail: "test@argos-ci.com",
      },
    },
    {
      // git records it as `Argos Test <>`.
      name: "an author without an email",
      message: "chore: anonymous",
      author: "Argos Test",
      email: "",
      expected: {
        title: "chore: anonymous",
        authorName: "Argos Test",
        authorEmail: null,
      },
    },
  ])("reads $name", ({ message, author, email, expected }) => {
    git(
      "-c",
      `user.name=${author}`,
      "-c",
      `user.email=${email}`,
      "commit",
      "--allow-empty",
      "--allow-empty-message",
      "-m",
      message,
    );

    expect(readCommitDetails(git("rev-parse", "HEAD"))).toEqual(expected);
  });

  it("ignores the signature check of log.showSignature", () => {
    const keyPath = join(root, "signing-key");
    execFileSync("ssh-keygen", [
      "-q",
      "-t",
      "ed25519",
      "-N",
      "",
      "-f",
      keyPath,
    ]);
    git("config", "gpg.format", "ssh");
    git("config", "user.signingkey", keyPath);
    git("config", "log.showSignature", "true");
    git("commit", "--allow-empty", "-S", "-m", "signed");

    expect(readCommitDetails(git("rev-parse", "HEAD"))).toEqual({
      title: "signed",
      authorName: "Argos Test",
      authorEmail: "test@argos-ci.com",
    });
  });

  it("returns null for an unknown commit", () => {
    expect(readCommitDetails("f".repeat(40))).toBe(null);
  });

  it.each([
    { name: "a shallow clone", options: ["--depth=1"] },
    // git would fetch the commit from origin unless told not to.
    { name: "a partial clone", options: ["--depth=1", "--filter=blob:none"] },
  ])("returns null for a commit missing from $name", ({ options }) => {
    git("commit", "--allow-empty", "-m", "parent");
    const parentSha = git("rev-parse", "HEAD");
    git("commit", "--allow-empty", "-m", "head");
    git("branch", "-M", "main");
    git("push", "origin", "main");

    const cloneDir = join(root, "clone");
    execFileSync("git", [
      "clone",
      ...options,
      "--branch",
      "main",
      `file://${bareDir}`,
      cloneDir,
    ]);
    process.chdir(cloneDir);

    expect(readCommitDetails(parentSha)).toBe(null);
  });
});
