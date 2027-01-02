---
name: argos-setup
description: >
  Set up Argos visual testing in a repository end to end, from the terminal:
  sign the user in or up, create the Argos project, store its API key as a CI
  secret, install the SDK for Playwright, Vitest, Storybook, Cypress,
  WebdriverIO, Puppeteer or any other test framework, capture the first
  screenshots, and open the pull request that uploads the first build. Use
  whenever someone asks to install, add, configure or try Argos, to add visual
  testing or visual regression testing to a project that has none, or to connect
  a repository to Argos, and when a CI job fails because `ARGOS_TOKEN` is missing.
  The user only approves a sign-in page: you do the rest. To work with the builds
  of a project that already uses Argos, use argos-cli or argos-pr-review instead.
license: MIT
metadata:
  author: argos-ci
  homepage: https://argos-ci.com
  source: https://github.com/argos-ci/argos-javascript
argument-hint: The user approves `argos login` in their browser, with "Admin" access. Without a browser on this machine, it needs a personal API key.
---

# Set up Argos in a repository

You can do the whole setup, except what needs the user's identity: approving the
sign-in, and connecting the repository to Argos at the end. Start the sign-in
early, and work on the code while the user approves it.

Below, `argos` stands for `npx -y @argos-ci/cli@latest`, which needs Node.js 22 or
later. The **argos-cli** skill covers every command.

## Workflow

1. **Look at the repository.**

   - The framework that tests its UI: Playwright, Vitest browser mode, Storybook,
     Cypress, WebdriverIO or Puppeteer. If there are several, ask which one to set
     up. If there is none, use the "Any test framework" guide.
   - Its CI, and the workflow that runs these tests.
   - Traces of Argos: an `@argos-ci/*` dependency, or `ARGOS_TOKEN` in the CI
     configuration or in `gh secret list`. If you find some, do only what is
     missing, and ask before replacing a secret.

2. **Sign in.** `argos whoami --json` tells whether the user already is. If not,
   run `argos login` in the background: it opens the browser, prints the same URL,
   and waits 5 minutes. Tell the user to:

   - open the URL, and sign up there if they have no Argos account;
   - choose **"Admin"** access. The default, "Read and write", can't create a
     project or an API key.

   If it times out while they sign up, run it again: they only have the access left
   to approve.

   The browser must run on this machine, since it hands the session back on
   `127.0.0.1`. In a remote or cloud environment, ask the user to create a personal
   API key in their Argos settings, under **API keys**, and to set it as the
   `ARGOS_TOKEN` environment variable of your environment. Never ask for it in the
   chat.

3. **Pick the account.** `argos whoami --json` lists them in `accounts`. With one,
   use it. With several, ask which one owns the project, unless the user named it.

   A personal account is free and needs no card. A team can only be created at
   https://app.argos-ci.com/teams/new, and only its owners can create a project in
   it. Choosing a paid plan is the user's decision.

4. **Create the project**, named after the repository:

   ```bash
   argos create-project web --account acme --json
   ```

   If the name is already used, read that project with
   `argos project get --project acme/web --json`, and ask whether to use it or to
   pick another name.

5. **Store its API key in CI**, straight from one command to the other, so that it
   is never displayed or written to a file. On GitHub Actions, once `gh auth status`
   passes:

   ```bash
   set -o pipefail
   argos project token create --project acme/web --name "GitHub Actions" --expires-in 365 --json \
     | jq -er .token | gh secret set ARGOS_TOKEN
   ```

   Tell the user when the key expires. If storing it failed, revoke the key you
   created (`argos project token list`, then `argos project token revoke <tokenId>`)
   before you try again.

   With another CI, pipe it into that provider's CLI if it reads a secret from
   stdin. Otherwise, leave this step to the user: they create the key in the
   project's **Settings → Authentication** and add it to their CI as `ARGOS_TOKEN`.

6. **Install the SDK.** Read https://argos-ci.com/docs/quickstart.md, then follow the
   guide of the framework. Append `.md` to the URL of any docs page to read it as
   Markdown.

   - Use the package manager of the repository.
   - Capture one or two important pages in tests that exist. Write a test only if
     there is none to extend, and leave the rest of the suite as it is.
   - Pass the `ARGOS_TOKEN` secret to the step that runs the tests, on pull requests
     and on the default branch. Create a workflow only if there is none.
   - Run the tests locally, open the screenshots to check they show the page, and
     keep them out of Git.

7. **Open the pull request**, or ask first if the user didn't expect one. Once its
   CI has run, check the build:

   ```bash
   argos build list --project acme/web --branch "$(git branch --show-current)" --json
   ```

   Its `type` is `orphan`: Argos has nothing to compare it with until a build runs on
   the default branch, which merging the pull request does. If there is no build, read
   the CI logs of the upload.

8. **Report** the pull request, the URL of the build, and what is left to the user:

   - Connect the repository at
     `https://app.argos-ci.com/<account>/<project>/settings/git`. Argos needs it to
     post its check and its comment on pull requests.
   - Merge the pull request, to get the first baseline.
   - Run `argos logout` if they don't want to keep "Admin" access on this machine.

## Rules

- `ARGOS_TOKEN` in the environment wins over `argos login`. If it holds a project API
  key, run the commands above with `env -u ARGOS_TOKEN`.
- An `Insufficient scope` error means the user didn't choose "Admin": run
  `argos login` again.
- Never print an API key, commit it, or put it in a workflow file. If one was
  displayed, revoke it and create another.
- Don't create a second project or key to work around an error. Read the error first.
