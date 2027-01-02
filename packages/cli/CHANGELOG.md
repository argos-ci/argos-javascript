# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [7.6.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.5.0...%40argos-ci%2Fcli%407.6.0) (2027-01-02)

### Features

* **api-client:** add the build summary endpoint ([4e8a041](https://github.com/argos-ci/argos-javascript/commit/4e8a04166a5a8cffa8c3d55787220e519d929a3a))
* **cli:** explain why the snapshots of a build changed ([4478781](https://github.com/argos-ci/argos-javascript/commit/44787816cdfb4d12030e95fab19fc50f35431dfb))
* **cli:** show the test minutes of an account by suite ([ffec6b8](https://github.com/argos-ci/argos-javascript/commit/ffec6b8f6b3df2f2b4a0428701f31cfd85adf5a6))
* **cli:** summarize what changed in a build ([accb29f](https://github.com/argos-ci/argos-javascript/commit/accb29f918ebe2f31af9f333db64b64731d8bbd2))


# [7.5.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.4.1...%40argos-ci%2Fcli%407.5.0) (2026-12-31)

### Features

* **cli:** compare screenshots locally with `argos diff` ([41ab035](https://github.com/argos-ci/argos-javascript/commit/41ab0352f91d5ed62cd20cd8c22ac2420d6406c4))


## [7.4.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.4.0...%40argos-ci%2Fcli%407.4.1) (2026-12-24)

**Note:** Version bump only for package @argos-ci/cli





# [7.4.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.3.3...%40argos-ci%2Fcli%407.4.0) (2026-12-18)

### Features

* **cli:** read Test insights ([babe3fe](https://github.com/argos-ci/argos-javascript/commit/babe3fe116259d0af7ce30c469443b8911664371))


## [7.3.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.3.2...%40argos-ci%2Fcli%407.3.3) (2026-12-16)

**Note:** Version bump only for package @argos-ci/cli





## [7.3.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.3.1...%40argos-ci%2Fcli%407.3.2) (2026-12-16)

**Note:** Version bump only for package @argos-ci/cli





## [7.3.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.3.0...%40argos-ci%2Fcli%407.3.1) (2026-12-15)

**Note:** Version bump only for package @argos-ci/cli





# [7.3.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.2.0...%40argos-ci%2Fcli%407.3.0) (2026-12-14)

### Features

* **cli:** pause, resume, delete, test and inspect automation rules ([95a9deb](https://github.com/argos-ci/argos-javascript/commit/95a9deb60432fc5d691963694c4a8674ba4e7323))


# [7.2.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.1.0...%40argos-ci%2Fcli%407.2.0) (2026-12-06)

### Features

* **cli:** filter project deployments and mark external ones ([b611d51](https://github.com/argos-ci/argos-javascript/commit/b611d5157fa15cc19d1bc9e41b391ee08e1d25a6))
* **cli:** print the Storybook MCP URL after a deploy ([5e93251](https://github.com/argos-ci/argos-javascript/commit/5e932512007ae36a25e87cc396064ddb9d989e4b))
* **cli:** read a team's audit log ([2eac2aa](https://github.com/argos-ci/argos-javascript/commit/2eac2aa12360a4315136924866f9fca3c803af64))
* **cli:** resolve and unresolve a flaky test ([d10891d](https://github.com/argos-ci/argos-javascript/commit/d10891d47b77eb3d5e24228163e791f0ac0681cf))
* **cli:** subscribe a webhook to test regressions ([4bb49e3](https://github.com/argos-ci/argos-javascript/commit/4bb49e34aa8857a846e2f85e0acdd54bd3e8d441)), closes [argos-ci/argos#2932](https://github.com/argos-ci/argos/issues/2932)


# [7.1.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.0.1...%40argos-ci%2Fcli%407.1.0) (2026-12-02)

### Features

* **core:** accept the commits of SHA-256 repositories ([cc3f0ae](https://github.com/argos-ci/argos-javascript/commit/cc3f0ae777439d526cb58469eaec5e85f43ef049))


## [7.0.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%407.0.0...%40argos-ci%2Fcli%407.0.1) (2026-12-02)

**Note:** Version bump only for package @argos-ci/cli





# [7.0.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.16.2...%40argos-ci%2Fcli%407.0.0) (2026-12-01)

### Bug Fixes

* name project tokens in errors and fix the --ignore example ([8b8a9c9](https://github.com/argos-ci/argos-javascript/commit/8b8a9c9a47533835ee0f53d6713d91509f973af9))

### Features

* replace threshold with diff settings ([c38b35f](https://github.com/argos-ci/argos-javascript/commit/c38b35ffddc488b3594d59cb5a210a067c63df31))

### BREAKING CHANGES

* `threshold` is removed, replaced by `diff`: the `threshold`
  screenshot and upload option becomes `diff`, `--threshold` becomes `--diff`
  and `ARGOS_THRESHOLD` becomes `ARGOS_DIFF`. To migrate, replace `threshold: t`
  with the nearest preset: 0 is "strict", 0.33 is "sensitive", 0.5 is "standard"
  (the default, so you can drop it), 0.67 is "tolerant" and 1 is "relaxed". For
  any other value, use custom detectors:
  `diff: { detectors: [{ colorThreshold: 0.1, minDiffArea: "10px" }] }`.


## [6.16.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.16.1...%40argos-ci%2Fcli%406.16.2) (2026-12-01)

**Note:** Version bump only for package @argos-ci/cli





## [6.16.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.16.0...%40argos-ci%2Fcli%406.16.1) (2026-11-30)

**Note:** Version bump only for package @argos-ci/cli





# [6.16.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.15.0...%40argos-ci%2Fcli%406.16.0) (2026-11-26)

### Features

* report a deployment hosted elsewhere with `argos deploy --url` ([049af81](https://github.com/argos-ci/argos-javascript/commit/049af812c19f12994431163b2be4b9a42443544e))


# [6.15.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.14.0...%40argos-ci%2Fcli%406.15.0) (2026-11-22)

### Features

* **cli:** add commands to manage webhooks and their deliveries ([3025d9f](https://github.com/argos-ci/argos-javascript/commit/3025d9f07974f3a36a1be4a680449868e867d7f0)), closes [argos-ci/argos#2787](https://github.com/argos-ci/argos/issues/2787)


# [6.14.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.13.0...%40argos-ci%2Fcli%406.14.0) (2026-11-19)

### Features

* **cli:** accept the billing team role ([eddbbae](https://github.com/argos-ci/argos-javascript/commit/eddbbaec3a3a110006186ab242ac9abb98e4a77a))
* **cli:** add --anchor-area to pin a comment to an area ([118baa8](https://github.com/argos-ci/argos-javascript/commit/118baa85f52d3709d1104aa31e8c911db028cb3e))


# [6.13.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.12.0...%40argos-ci%2Fcli%406.13.0) (2026-11-17)

### Features

* **cli:** add --ignore-upload-failures to argos upload ([d0b93d9](https://github.com/argos-ci/argos-javascript/commit/d0b93d990a306b39501f5c9cbd9e4abbb4960a26))
* **cli:** add `--time-zone` to `argos analytics` ([3fec4d3](https://github.com/argos-ci/argos-javascript/commit/3fec4d3f63a614204130c01ca7bc7192ef92359a))


# [6.12.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.11.0...%40argos-ci%2Fcli%406.12.0) (2026-11-16)

### Bug Fixes

* **cli:** request `account:admin` so `account` commands work with `argos login` ([10f4338](https://github.com/argos-ci/argos-javascript/commit/10f4338903bc6cc0b852724d4a87e5fa7b708694))
* follow the project token API's new defaults ([f7db756](https://github.com/argos-ci/argos-javascript/commit/f7db7561ce73072989480e96b0ca541c86087d01)), closes [argos-ci/argos#2747](https://github.com/argos-ci/argos/issues/2747)
* give new project tokens every permission by default ([d5f6c20](https://github.com/argos-ci/argos-javascript/commit/d5f6c20eba3951cc99e2d668657de0c637ce8d49)), closes [argos-ci/argos#2747](https://github.com/argos-ci/argos/issues/2747)

### Features

* **cli:** add commands to create, list and revoke project tokens ([3401211](https://github.com/argos-ci/argos-javascript/commit/3401211aad50737f3b5d1591b66a4b0f0242c619)), closes [argos-ci/argos#2747](https://github.com/argos-ci/argos/issues/2747)
* **cli:** turn auto-approval on or off with `project update` ([58c7cf7](https://github.com/argos-ci/argos-javascript/commit/58c7cf7cb3a14ffa428f1e9b250c88cb58f011b3)), closes [#386](https://github.com/argos-ci/argos-javascript/issues/386) [argos-ci/argos#2754](https://github.com/argos-ci/argos/issues/2754)
* name the project on the endpoints a project token uses ([8157a18](https://github.com/argos-ci/argos-javascript/commit/8157a18b38cc7ee58e9cc04614fbfd2c18e64013)), closes [argos-ci/argos#2747](https://github.com/argos-ci/argos/issues/2747)


# [6.11.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.10.0...%40argos-ci%2Fcli%406.11.0) (2026-10-21)

### Features

* **cli:** add `build list`, `build download` and `baseline download` ([b0c5dc3](https://github.com/argos-ci/argos-javascript/commit/b0c5dc3256ee833edf23e3e7d3ffbfd489a0f35c))


# [6.10.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.9.6...%40argos-ci%2Fcli%406.10.0) (2026-10-16)

### Features

* **cli:** add `docs search` command ([42e234a](https://github.com/argos-ci/argos-javascript/commit/42e234ab916b6136edfddbb5b93b8e7c42c27da3))


## [6.9.6](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.9.5...%40argos-ci%2Fcli%406.9.6) (2026-10-04)

**Note:** Version bump only for package @argos-ci/cli





## [6.9.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.9.4...%40argos-ci%2Fcli%406.9.5) (2026-09-30)

**Note:** Version bump only for package @argos-ci/cli





## [6.9.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.9.3...%40argos-ci%2Fcli%406.9.4) (2026-09-13)

### Bug Fixes

* **cli:** strip terminal escapes from OAuth error text (GHSA-q9j4-4h4j-mv5m) ([#382](https://github.com/argos-ci/argos-javascript/issues/382)) ([3e83d45](https://github.com/argos-ci/argos-javascript/commit/3e83d453711d1660e2a776d751de5431523ec716))


## [6.9.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.9.2...%40argos-ci%2Fcli%406.9.3) (2026-09-11)

**Note:** Version bump only for package @argos-ci/cli





## [6.9.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.9.1...%40argos-ci%2Fcli%406.9.2) (2026-09-04)

**Note:** Version bump only for package @argos-ci/cli





## [6.9.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.9.0...%40argos-ci%2Fcli%406.9.1) (2026-08-26)

**Note:** Version bump only for package @argos-ci/cli





# [6.9.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.8.0...%40argos-ci%2Fcli%406.9.0) (2026-08-13)

### Features

* **cli:** identify the coding agent driving the CLI ([#367](https://github.com/argos-ci/argos-javascript/issues/367)) ([01d10cd](https://github.com/argos-ci/argos-javascript/commit/01d10cd41a6448521f1274cff12a67b50695967f))


# [6.8.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.7.0...%40argos-ci%2Fcli%406.8.0) (2026-08-11)

### Bug Fixes

* **cli:** request media scopes at login ([#363](https://github.com/argos-ci/argos-javascript/issues/363)) ([09576db](https://github.com/argos-ci/argos-javascript/commit/09576db30a57b8de41cf6a611a9653cd0da89507))

### Features

* support media uploads ([4c8577c](https://github.com/argos-ci/argos-javascript/commit/4c8577c08ff1d9681c5b951dc73665cc8b7955c8))


# [6.7.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.6.1...%40argos-ci%2Fcli%406.7.0) (2026-08-08)

### Features

* **cli:** expose team, project, test and review management ([148648a](https://github.com/argos-ci/argos-javascript/commit/148648aaca98493b3294c308379137f18d025f0b)), closes [argos-ci/argos#2440](https://github.com/argos-ci/argos/issues/2440)


## [6.6.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcli%406.6.0...%40argos-ci%2Fcli%406.6.1) (2026-08-02)

**Note:** Version bump only for package @argos-ci/cli





# [6.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.5.0...@argos-ci/cli@6.6.0) (2026-07-31)


### Features

* **cli:** add test and test-comment commands ([5a2bce5](https://github.com/argos-ci/argos-javascript/commit/5a2bce515595173ae726b739bc0cdf345bef66ce))





# [6.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.4.1...@argos-ci/cli@6.5.0) (2026-07-25)


### Features

* **playwright:** warn when recommended Chromium launch options are missing ([a8f6c55](https://github.com/argos-ci/argos-javascript/commit/a8f6c556362962da57eb0e6d21f18ee2bf622a09))





## [6.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.4.0...@argos-ci/cli@6.4.1) (2026-07-23)

**Note:** Version bump only for package @argos-ci/cli





# [6.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.3.0...@argos-ci/cli@6.4.0) (2026-07-20)


### Bug Fixes

* **cli:** don't report transient refresh failures as expired sessions ([92e4aad](https://github.com/argos-ci/argos-javascript/commit/92e4aad95b6269e51fff24a45db3a971b5853237))
* **cli:** fall back to a legacy token when OAuth refresh fails ([dd5c012](https://github.com/argos-ci/argos-javascript/commit/dd5c012e7e31730ebb2bb76c9579f8aa0b250d3b))
* **cli:** gate login colors on the destination stream ([ea834e7](https://github.com/argos-ci/argos-javascript/commit/ea834e777cea4fb6d456b1378a1742964d6c1be4))
* **cli:** reject token responses without a refresh token ([ab6bdb9](https://github.com/argos-ci/argos-javascript/commit/ab6bdb9c31f517747cf3a35dc05bbd4f9d852d8a))
* **cli:** reject token responses without a valid expiry ([68d6bdc](https://github.com/argos-ci/argos-javascript/commit/68d6bdc8514d69d2c5ad6d5ad20951073e99bead))
* **cli:** treat a non-string token as an invalid config ([17b3752](https://github.com/argos-ci/argos-javascript/commit/17b37529d4ad6f441afdfdd00521b8657012437d))


### Features

* **cli:** use OAuth 2.1 for argos login (ARG-426) ([848e472](https://github.com/argos-ci/argos-javascript/commit/848e472e8e06b9498635d908f2c6ab8828d199cf))





# [6.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.2.0...@argos-ci/cli@6.3.0) (2026-07-12)


### Features

* **cli:** add `analytics` command to fetch account analytics ([2948e9d](https://github.com/argos-ci/argos-javascript/commit/2948e9d44bc11a2465c1b81d7cd276747f112a9d)), closes [argos-ci/argos#2357](https://github.com/argos-ci/argos/issues/2357)
* **cli:** add change ignore/unignore and test flakiness in build snapshots ([007a707](https://github.com/argos-ci/argos-javascript/commit/007a7077dc8b8402af54df26357fb57d7063196b))





# [6.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.1.4...@argos-ci/cli@6.2.0) (2026-07-10)


### Features

* add --skip-if-empty option to argos finalize ([#341](https://github.com/argos-ci/argos-javascript/issues/341)) ([b0c00eb](https://github.com/argos-ci/argos-javascript/commit/b0c00ebe9f9ad5d7248592bc5b89dc7f52bb72bf))
* **cli:** add create-project command ([91a8494](https://github.com/argos-ci/argos-javascript/commit/91a849409e6910c338bb0def026f5ebdfcd0b674))





## [6.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.1.3...@argos-ci/cli@6.1.4) (2026-07-09)

**Note:** Version bump only for package @argos-ci/cli





## [6.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.1.2...@argos-ci/cli@6.1.3) (2026-07-09)

**Note:** Version bump only for package @argos-ci/cli





## [6.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.1.1...@argos-ci/cli@6.1.2) (2026-07-09)

**Note:** Version bump only for package @argos-ci/cli





## [6.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.1.0...@argos-ci/cli@6.1.1) (2026-07-09)

**Note:** Version bump only for package @argos-ci/cli





# [6.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@6.0.0...@argos-ci/cli@6.1.0) (2026-07-01)


### Features

* **cli:** add whoami command ([d864363](https://github.com/argos-ci/argos-javascript/commit/d8643634645360b2350b22e55e7d95e982792462))





# [6.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.1.3...@argos-ci/cli@6.0.0) (2026-06-29)


### Bug Fixes

* **cli:** accept build URLs with trailing path segments ([3a7f711](https://github.com/argos-ci/argos-javascript/commit/3a7f711dcf46ce69ae8eca08e5c254b3734d6a6c))
* **cli:** use the stored login token for project-auth commands ([4328659](https://github.com/argos-ci/argos-javascript/commit/43286592393a16508179ca8fff6f5662d0cb2922))


### Features

* **cli:** expose review and comment commands ([dd4df47](https://github.com/argos-ci/argos-javascript/commit/dd4df47991736be42f2000a8674bf1de5b8f4bf1)), closes [argos-ci/argos#2287](https://github.com/argos-ci/argos/issues/2287)


### BREAKING CHANGES

* **cli:** argos build review --conclusion <approve|request-changes>
is replaced by argos review create --event <approve|reject|comment> [--body].

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>





## [5.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.1.2...@argos-ci/cli@5.1.3) (2026-06-26)


### Bug Fixes

* don't treat empty ARGOS_SUBSET/ARGOS_PARALLEL env as enabled ([8134950](https://github.com/argos-ci/argos-javascript/commit/8134950565288a3184adf4279d26674b5089b2d3))





## [5.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.1.1...@argos-ci/cli@5.1.2) (2026-06-23)


### Bug Fixes

* surface HTTP status and raw body in API errors ([6c465a3](https://github.com/argos-ci/argos-javascript/commit/6c465a345ae95a3e20240653a4749831f3b94d79))





## [5.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.1.0...@argos-ci/cli@5.1.1) (2026-06-21)

**Note:** Version bump only for package @argos-ci/cli





# [5.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.0.5...@argos-ci/cli@5.1.0) (2026-06-20)


### Features

* **core:** allow specifying a project for tokenless authentication ([#318](https://github.com/argos-ci/argos-javascript/issues/318)) ([2fd3b58](https://github.com/argos-ci/argos-javascript/commit/2fd3b585ce7356e1a43e480243c758a5de2b92f6))
* **core:** surface S3 error details on upload failure ([#316](https://github.com/argos-ci/argos-javascript/issues/316)) ([d913ac8](https://github.com/argos-ci/argos-javascript/commit/d913ac8935d9e54993cef22368cc5f45d3e3204d))





## [5.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.0.4...@argos-ci/cli@5.0.5) (2026-06-10)

**Note:** Version bump only for package @argos-ci/cli





## [5.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.0.3...@argos-ci/cli@5.0.4) (2026-05-28)

**Note:** Version bump only for package @argos-ci/cli





## [5.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.0.2...@argos-ci/cli@5.0.3) (2026-05-26)

**Note:** Version bump only for package @argos-ci/cli





## [5.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.0.1...@argos-ci/cli@5.0.2) (2026-05-21)

**Note:** Version bump only for package @argos-ci/cli





## [5.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@5.0.0...@argos-ci/cli@5.0.1) (2026-05-20)

**Note:** Version bump only for package @argos-ci/cli





# [5.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.3.1...@argos-ci/cli@5.0.0) (2026-05-11)


### Features

* make GitHub tokenless auth more secure ([#301](https://github.com/argos-ci/argos-javascript/issues/301)) ([41b62d0](https://github.com/argos-ci/argos-javascript/commit/41b62d01df05cae2fb5d6145b4f62ccb65aebc4e))
* require Node.js v22+ ([460a431](https://github.com/argos-ci/argos-javascript/commit/460a431ffb003a743bfab8af6e8451da45483bfd))
* support GitHub Actions OIDC authentication ([#296](https://github.com/argos-ci/argos-javascript/issues/296)) ([a8956ce](https://github.com/argos-ci/argos-javascript/commit/a8956ce7a9ff37f3ccbc3440b811083ada675daf))


### BREAKING CHANGES

* Node.js 22+ required





## [4.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.3.0...@argos-ci/cli@4.3.1) (2026-05-03)

**Note:** Version bump only for package @argos-ci/cli





# [4.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.2.0...@argos-ci/cli@4.3.0) (2026-05-02)


### Features

* **deploy:** allow to deploy a static build ([#292](https://github.com/argos-ci/argos-javascript/issues/292)) ([4f1cfa9](https://github.com/argos-ci/argos-javascript/commit/4f1cfa9db40cef760779b553b622524abcf6b199))
* **deploy:** finalize deploy command ([#293](https://github.com/argos-ci/argos-javascript/issues/293)) ([5d29a15](https://github.com/argos-ci/argos-javascript/commit/5d29a153a04bdac28310d1f14f90dadbad7a7115))





# [4.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.1.4...@argos-ci/cli@4.2.0) (2026-04-17)


### Features

* **cli:** add builds commands ([b2fbf3e](https://github.com/argos-ci/argos-javascript/commit/b2fbf3ec8a44a074fa871de6ada720bad60e37e0))
* **cli:** add login command ([add22e0](https://github.com/argos-ci/argos-javascript/commit/add22e031b04c7ec256902e06ddcdfd75ed8fe61))
* **cli:** fix review comments ([b05fb9b](https://github.com/argos-ci/argos-javascript/commit/b05fb9bf9279e861f97f30c369a93929d0af54ec))
* **cli:** review build command ([0712094](https://github.com/argos-ci/argos-javascript/commit/0712094ba78777498cb0d165a26a0b16d4f92f17))
* **cli:** use new endpoint in build command ([7617772](https://github.com/argos-ci/argos-javascript/commit/76177722b78d6531260430fad6e92d9b1b6cf6e3))





## [4.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.1.3...@argos-ci/cli@4.1.4) (2026-03-29)

**Note:** Version bump only for package @argos-ci/cli





## [4.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.1.2...@argos-ci/cli@4.1.3) (2026-03-27)

**Note:** Version bump only for package @argos-ci/cli





## [4.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.1.1...@argos-ci/cli@4.1.2) (2026-03-18)

**Note:** Version bump only for package @argos-ci/cli





## [4.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.1.0...@argos-ci/cli@4.1.1) (2026-02-20)

**Note:** Version bump only for package @argos-ci/cli





# [4.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.0.5...@argos-ci/cli@4.1.0) (2026-01-31)


### Features

* add `subset` option ([191d6ce](https://github.com/argos-ci/argos-javascript/commit/191d6ce2516e52cc5e94def3ca74e7b86c657147))





## [4.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.0.4...@argos-ci/cli@4.0.5) (2026-01-24)

**Note:** Version bump only for package @argos-ci/cli





## [4.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.0.3...@argos-ci/cli@4.0.4) (2026-01-13)

**Note:** Version bump only for package @argos-ci/cli





## [4.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.0.2...@argos-ci/cli@4.0.3) (2025-12-15)

**Note:** Version bump only for package @argos-ci/cli





## [4.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.0.1...@argos-ci/cli@4.0.2) (2025-12-14)

**Note:** Version bump only for package @argos-ci/cli





## [4.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@4.0.0...@argos-ci/cli@4.0.1) (2025-12-14)

**Note:** Version bump only for package @argos-ci/cli





# [4.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.2.1...@argos-ci/cli@4.0.0) (2025-12-13)


### Features

* separate skip command ([de8d4cf](https://github.com/argos-ci/argos-javascript/commit/de8d4cf1dc084eb16812d6f652b201251f9bc7b0))


### BREAKING CHANGES

* - `@argos-ci/cli`: `argos upload --skipped` is now `argos skip`
- `@argos-ci/core`: `upload` no longer accepts `skipped` option, a new
  `skip` method has been added instead





## [3.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.2.0...@argos-ci/cli@3.2.1) (2025-11-03)

**Note:** Version bump only for package @argos-ci/cli





# [3.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.1.2...@argos-ci/cli@3.2.0) (2025-10-30)


### Features

* **storybook:** support Storybook v10 and Vitest 4 ([f988c7e](https://github.com/argos-ci/argos-javascript/commit/f988c7e4ecafb96a4a00be9389e1add505860df8)), closes [#239](https://github.com/argos-ci/argos-javascript/issues/239)





## [3.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.1.1...@argos-ci/cli@3.1.2) (2025-10-24)

**Note:** Version bump only for package @argos-ci/cli





## [3.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.1.0...@argos-ci/cli@3.1.1) (2025-10-24)

**Note:** Version bump only for package @argos-ci/cli





# [3.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.10...@argos-ci/cli@3.1.0) (2025-10-05)


### Features

* **skip:** allow to mark a build as skipped ([5cd48f3](https://github.com/argos-ci/argos-javascript/commit/5cd48f3395d784e0fdca1c77850d16b86ae28f70))





## [3.0.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.9...@argos-ci/cli@3.0.10) (2025-09-27)

**Note:** Version bump only for package @argos-ci/cli





## [3.0.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.8...@argos-ci/cli@3.0.9) (2025-09-17)


### Bug Fixes

* **config:** fix setting parallel mode from environment vars ([fc25216](https://github.com/argos-ci/argos-javascript/commit/fc252168e6886cc47cd0d80fada00e4b39ddb871)), closes [#1825](https://github.com/argos-ci/argos-javascript/issues/1825)





## [3.0.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.7...@argos-ci/cli@3.0.8) (2025-09-11)

**Note:** Version bump only for package @argos-ci/cli





## [3.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.6...@argos-ci/cli@3.0.7) (2025-09-09)

**Note:** Version bump only for package @argos-ci/cli





## [3.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.5...@argos-ci/cli@3.0.6) (2025-08-27)

**Note:** Version bump only for package @argos-ci/cli





## [3.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.4...@argos-ci/cli@3.0.5) (2025-08-26)


### Bug Fixes

* **config:** improve parallel validation ([26d4f35](https://github.com/argos-ci/argos-javascript/commit/26d4f35ed364457d46afc5fc91225fdeb565c320))





## [3.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.3...@argos-ci/cli@3.0.4) (2025-08-22)

**Note:** Version bump only for package @argos-ci/cli





## [3.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.2...@argos-ci/cli@3.0.3) (2025-08-16)

**Note:** Version bump only for package @argos-ci/cli





## [3.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.1...@argos-ci/cli@3.0.2) (2025-08-13)

**Note:** Version bump only for package @argos-ci/cli





## [3.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@3.0.0...@argos-ci/cli@3.0.1) (2025-08-11)

**Note:** Version bump only for package @argos-ci/cli





# [3.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.10...@argos-ci/cli@3.0.0) (2025-08-02)


### Features

* require Node.js > 20 ([c894a82](https://github.com/argos-ci/argos-javascript/commit/c894a82c1b51acfced9892b32b31ebbf699282ca))


### BREAKING CHANGES

* Node.js v20 or higher is now required





## [2.5.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.9...@argos-ci/cli@2.5.10) (2025-08-02)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.8...@argos-ci/cli@2.5.9) (2025-08-01)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.7...@argos-ci/cli@2.5.8) (2025-07-14)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.6...@argos-ci/cli@2.5.7) (2025-05-15)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.5...@argos-ci/cli@2.5.6) (2025-03-25)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.4...@argos-ci/cli@2.5.5) (2025-01-18)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.3...@argos-ci/cli@2.5.4) (2025-01-14)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.2...@argos-ci/cli@2.5.3) (2024-12-03)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.1...@argos-ci/cli@2.5.2) (2024-12-03)

**Note:** Version bump only for package @argos-ci/cli





## [2.5.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.5.0...@argos-ci/cli@2.5.1) (2024-11-20)

**Note:** Version bump only for package @argos-ci/cli





# [2.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.4.7...@argos-ci/cli@2.5.0) (2024-10-27)


### Features

* allow to customization stabilization options ([073c081](https://github.com/argos-ci/argos-javascript/commit/073c081228c6ef8f4bfed84a1caee6b44e6ae642))





## [2.4.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.4.6...@argos-ci/cli@2.4.7) (2024-10-25)

**Note:** Version bump only for package @argos-ci/cli





## [2.4.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.4.5...@argos-ci/cli@2.4.6) (2024-10-21)

**Note:** Version bump only for package @argos-ci/cli





## [2.4.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.4.4...@argos-ci/cli@2.4.5) (2024-10-11)

**Note:** Version bump only for package @argos-ci/cli





## [2.4.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.4.3...@argos-ci/cli@2.4.4) (2024-10-08)

**Note:** Version bump only for package @argos-ci/cli





## [2.4.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.4.2...@argos-ci/cli@2.4.3) (2024-09-08)

**Note:** Version bump only for package @argos-ci/cli





## [2.4.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.4.1...@argos-ci/cli@2.4.2) (2024-09-02)

**Note:** Version bump only for package @argos-ci/cli





## [2.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.4.0...@argos-ci/cli@2.4.1) (2024-09-01)


### Bug Fixes

* support no finalized build ([d59c831](https://github.com/argos-ci/argos-javascript/commit/d59c831eae2fbb31914ca9354671f2d89f28b4fe))





# [2.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.3.3...@argos-ci/cli@2.4.0) (2024-08-31)


### Features

* add finalize command ([53ce57d](https://github.com/argos-ci/argos-javascript/commit/53ce57d7bec003368575495e05781a31698b2816))





## 2.3.3 (2024-08-29)

**Note:** Version bump only for package @argos-ci/cli





## [2.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.3.1...@argos-ci/cli@2.3.2) (2024-08-24)

**Note:** Version bump only for package @argos-ci/cli





## [2.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.3.0...@argos-ci/cli@2.3.1) (2024-07-31)

**Note:** Version bump only for package @argos-ci/cli





# [2.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.2.0...@argos-ci/cli@2.3.0) (2024-07-08)


### Features

* allow to specify a threshold to control diff sensitivity ([820bb30](https://github.com/argos-ci/argos-javascript/commit/820bb3090c72607588d2f5c0829aa50f9a947de3))





# [2.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.1.0...@argos-ci/cli@2.2.0) (2024-06-16)


### Features

* compatibility to granular GitHub Actions jobs retries ([ac954dc](https://github.com/argos-ci/argos-javascript/commit/ac954dc896b538efe4a73db70a5320de9fed0a4a))





# [2.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.0.1...@argos-ci/cli@2.1.0) (2024-05-04)


### Features

* **mode:** add "mode" support ([#126](https://github.com/argos-ci/argos-javascript/issues/126)) ([91a53b6](https://github.com/argos-ci/argos-javascript/commit/91a53b6732d99eb95807b1b8d20c061e45a87951))





## [2.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@2.0.0...@argos-ci/cli@2.0.1) (2024-04-15)

**Note:** Version bump only for package @argos-ci/cli





# [2.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.12...@argos-ci/cli@2.0.0) (2024-04-05)


### Features

* upgrade dependencies ([dd66e29](https://github.com/argos-ci/argos-javascript/commit/dd66e29986fab384557e9be74ee5c8e8aad72d82))


### BREAKING CHANGES

* Node.js v18 or higher is required.





## [1.0.12](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.11...@argos-ci/cli@1.0.12) (2024-03-15)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.10...@argos-ci/cli@1.0.11) (2024-02-15)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.9...@argos-ci/cli@1.0.10) (2024-02-03)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.8...@argos-ci/cli@1.0.9) (2024-02-02)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.7...@argos-ci/cli@1.0.8) (2024-01-25)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.6...@argos-ci/cli@1.0.7) (2024-01-24)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.5...@argos-ci/cli@1.0.6) (2024-01-08)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.4...@argos-ci/cli@1.0.5) (2023-12-27)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.3...@argos-ci/cli@1.0.4) (2023-11-24)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.2...@argos-ci/cli@1.0.3) (2023-11-09)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.1...@argos-ci/cli@1.0.2) (2023-11-07)

**Note:** Version bump only for package @argos-ci/cli





## [1.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@1.0.0...@argos-ci/cli@1.0.1) (2023-11-03)

**Note:** Version bump only for package @argos-ci/cli





# [0.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.5.1...@argos-ci/cli@0.6.0) (2023-09-18)


### Features

* allow to specify ref branch & ref commit ([a6c4ee3](https://github.com/argos-ci/argos-javascript/commit/a6c4ee3d5eda68c2b224c385f7aaa32c565f2c8f))





## [0.5.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.5.0...@argos-ci/cli@0.5.1) (2023-09-10)


### Bug Fixes

* **cli:** fix --token usage in CLI ([673dda3](https://github.com/argos-ci/argos-javascript/commit/673dda34da12dacd378ee5035844730094a8667e))





# [0.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.4.7...@argos-ci/cli@0.5.0) (2023-09-09)


### Features

* modernize project ([43c9975](https://github.com/argos-ci/argos-javascript/commit/43c9975441ea49038851259db2bec314aa9f1df9))


### BREAKING CHANGES

* Require Node.js v16





## [0.4.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.4.6...@argos-ci/cli@0.4.7) (2023-09-09)

**Note:** Version bump only for package @argos-ci/cli





## [0.4.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.4.5...@argos-ci/cli@0.4.6) (2023-07-14)

**Note:** Version bump only for package @argos-ci/cli





## [0.4.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.4.4...@argos-ci/cli@0.4.5) (2023-07-11)


### Bug Fixes

* fix external dependencies ([8a25fe1](https://github.com/argos-ci/argos-javascript/commit/8a25fe14be0b393cb9d99bbc55f35a7a00e92449))





## [0.4.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.4.3...@argos-ci/cli@0.4.4) (2023-02-12)

**Note:** Version bump only for package @argos-ci/cli





## [0.4.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.4.2...@argos-ci/cli@0.4.3) (2023-01-18)

**Note:** Version bump only for package @argos-ci/cli

## [0.4.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.4.1...@argos-ci/cli@0.4.2) (2023-01-09)

**Note:** Version bump only for package @argos-ci/cli

## [0.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.4.0...@argos-ci/cli@0.4.1) (2023-01-08)

### Bug Fixes

- add ARGOS_PR_NUMBER, remove --pull-request arg ([362bd57](https://github.com/argos-ci/argos-javascript/commit/362bd5725334ebaca2ce66a0bfabc3f8206dce74))

# [0.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.3.2...@argos-ci/cli@0.4.0) (2023-01-04)

### Features

- add prNumber option ([6ae3824](https://github.com/argos-ci/argos-javascript/commit/6ae38249c1cbe4901d464925f92982104cbc73df))

## [0.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.3.1...@argos-ci/cli@0.3.2) (2022-12-10)

**Note:** Version bump only for package @argos-ci/cli

## [0.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.3.0...@argos-ci/cli@0.3.1) (2022-11-23)

**Note:** Version bump only for package @argos-ci/cli

# [0.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.2.5...@argos-ci/cli@0.3.0) (2022-11-23)

### Features

- **cli:** log stack when an error occurs ([0c47590](https://github.com/argos-ci/argos-javascript/commit/0c47590879fbff1ab6ae9ca01390bc14059e3c91))

## [0.2.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.2.4...@argos-ci/cli@0.2.5) (2022-10-15)

**Note:** Version bump only for package @argos-ci/cli

## [0.2.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.2.3...@argos-ci/cli@0.2.4) (2022-10-15)

### Bug Fixes

- **windows:** use fileUrlToPath ([5304a17](https://github.com/argos-ci/argos-javascript/commit/5304a1766fe03498be162ea53d08390b0ae45d2d)), closes [#30](https://github.com/argos-ci/argos-javascript/issues/30)

## [0.2.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.2.2...@argos-ci/cli@0.2.3) (2022-09-14)

### Bug Fixes

- **cli:** fix error return code ([ef19012](https://github.com/argos-ci/argos-javascript/commit/ef1901203811aaaa514dbc7a7c7534976bffc3a4))

## [0.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.2.1...@argos-ci/cli@0.2.2) (2022-09-14)

**Note:** Version bump only for package @argos-ci/cli

## [0.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.2.0...@argos-ci/cli@0.2.1) (2022-09-07)

**Note:** Version bump only for package @argos-ci/cli

# [0.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.1.2...@argos-ci/cli@0.2.0) (2022-09-06)

### Features

- allow Node.js v14 ([3dff9a8](https://github.com/argos-ci/argos-javascript/commit/3dff9a8656e24dea5cc9d7fa659a114c6f5f7b29))

## [0.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.1.1...@argos-ci/cli@0.1.2) (2022-08-25)

**Note:** Version bump only for package @argos-ci/cli

## [0.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cli@0.1.0...@argos-ci/cli@0.1.1) (2022-08-25)

### Bug Fixes

- **cli:** fix cli binary ([12fe82a](https://github.com/argos-ci/argos-javascript/commit/12fe82a3c06a24c172d105058b05d6bcb3092843))

# 0.1.0 (2022-08-24)

### Features

- **cli:** setup cli package ([4f589a5](https://github.com/argos-ci/argos-javascript/commit/4f589a5c7e1355e05f82174424e8d3eab8875a0f))
