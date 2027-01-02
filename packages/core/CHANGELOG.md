# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [7.5.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.4.0...%40argos-ci%2Fcore%407.5.0) (2027-01-02)

### Features

* **core:** say which limit stops Argos from balancing the shards ([55c5365](https://github.com/argos-ci/argos-javascript/commit/55c53657e5a1d763d5d950415d36fd488ad0ffbd))


# [7.4.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.3.2...%40argos-ci%2Fcore%407.4.0) (2026-12-31)

### Bug Fixes

* **core:** send every pull request of a GitHub merge queue group ([dcd3ac1](https://github.com/argos-ci/argos-javascript/commit/dcd3ac1e15e0a421367aa6c8dd3a09847181a58e))

### Features

* **cli:** compare screenshots locally with `argos diff` ([41ab035](https://github.com/argos-ci/argos-javascript/commit/41ab0352f91d5ed62cd20cd8c22ac2420d6406c4))


## [7.3.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.3.1...%40argos-ci%2Fcore%407.3.2) (2026-12-24)

### Bug Fixes

* **core:** keep the preview URL on its base URL ([ca97814](https://github.com/argos-ci/argos-javascript/commit/ca978146230d77c324502eb5ace01ebb0dc23928))


## [7.3.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.3.0...%40argos-ci%2Fcore%407.3.1) (2026-12-18)

**Note:** Version bump only for package @argos-ci/core





# [7.3.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.2.0...%40argos-ci%2Fcore%407.3.0) (2026-12-16)

### Features

* **playwright:** start the longest files of a balanced shard first ([2ca1fa9](https://github.com/argos-ci/argos-javascript/commit/2ca1fa9052f8b2e105c04671decd6a423eb0b41e))


# [7.2.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.1.3...%40argos-ci%2Fcore%407.2.0) (2026-12-16)

### Bug Fixes

* balance shards only when every shard can ([ca29d75](https://github.com/argos-ci/argos-javascript/commit/ca29d75b0c06527e3df291c51afb46bb29676a64))

### Features

* **core:** get test durations and plan shards by duration ([8253298](https://github.com/argos-ci/argos-javascript/commit/8253298939c76ad17b04463249236cdd3bbc0b33))
* **core:** upload test reports from CI ([581ce98](https://github.com/argos-ci/argos-javascript/commit/581ce9899f6e5d21c7d05f05392672d90ca450e0))


## [7.1.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.1.2...%40argos-ci%2Fcore%407.1.3) (2026-12-15)

**Note:** Version bump only for package @argos-ci/core





## [7.1.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.1.1...%40argos-ci%2Fcore%407.1.2) (2026-12-14)

**Note:** Version bump only for package @argos-ci/core





## [7.1.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.1.0...%40argos-ci%2Fcore%407.1.1) (2026-12-06)

### Bug Fixes

* **core:** refuse media images over 100 million pixels before upload ([4d8688c](https://github.com/argos-ci/argos-javascript/commit/4d8688c31065633f8d3c87110a7eb4f2d6efa384))


# [7.1.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.0.1...%40argos-ci%2Fcore%407.1.0) (2026-12-02)

### Features

* **core:** accept the commits of SHA-256 repositories ([cc3f0ae](https://github.com/argos-ci/argos-javascript/commit/cc3f0ae777439d526cb58469eaec5e85f43ef049))


## [7.0.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%407.0.0...%40argos-ci%2Fcore%407.0.1) (2026-12-02)

### Bug Fixes

* **core:** retry file uploads to S3 ([29399be](https://github.com/argos-ci/argos-javascript/commit/29399beedc8414b21e656b2476f4cc3d84d225ad))
* **core:** send GitLab merge request metadata ([e47f7fb](https://github.com/argos-ci/argos-javascript/commit/e47f7fb6bc638314744cb0aede2d751463844166))


# [7.0.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.11.0...%40argos-ci%2Fcore%407.0.0) (2026-12-01)

### Bug Fixes

* name project tokens in errors and fix the --ignore example ([8b8a9c9](https://github.com/argos-ci/argos-javascript/commit/8b8a9c9a47533835ee0f53d6713d91509f973af9))

### Features

* **core:** send the commit author email when creating a build ([5d16d59](https://github.com/argos-ci/argos-javascript/commit/5d16d59061aa575ed11131687f0d71055c998cee))
* replace threshold with diff settings ([c38b35f](https://github.com/argos-ci/argos-javascript/commit/c38b35ffddc488b3594d59cb5a210a067c63df31))

### BREAKING CHANGES

* `threshold` is removed, replaced by `diff`: the `threshold`
  screenshot and upload option becomes `diff`, `--threshold` becomes `--diff`
  and `ARGOS_THRESHOLD` becomes `ARGOS_DIFF`. To migrate, replace `threshold: t`
  with the nearest preset: 0 is "strict", 0.33 is "sensitive", 0.5 is "standard"
  (the default, so you can drop it), 0.67 is "tolerant" and 1 is "relaxed". For
  any other value, use custom detectors:
  `diff: { detectors: [{ colorThreshold: 0.1, minDiffArea: "10px" }] }`.


# [6.11.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.10.1...%40argos-ci%2Fcore%406.11.0) (2026-12-01)

### Features

* **core:** send the commit title and author for skipped builds ([08a077d](https://github.com/argos-ci/argos-javascript/commit/08a077d8167f87275b255c44429c5a4aebcfcf55))
* **core:** send the commit title and author when creating a build ([b10682c](https://github.com/argos-ci/argos-javascript/commit/b10682ceea70bb2a7d2097e2d0f6d6f8746da2bc)), closes [argos-ci/argos#2871](https://github.com/argos-ci/argos/issues/2871)


## [6.10.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.10.0...%40argos-ci%2Fcore%406.10.1) (2026-11-30)

### Bug Fixes

* **core:** upload deployment files with a checksum-bound POST ([57e4df2](https://github.com/argos-ci/argos-javascript/commit/57e4df27176919650296762e2a53a81ae021d65f))

### Performance Improvements

* **core:** stream uploaded files from disk ([c51eb94](https://github.com/argos-ci/argos-javascript/commit/c51eb94d58c1e99344a054fe227bad780ce6e1e1))


# [6.10.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.9.3...%40argos-ci%2Fcore%406.10.0) (2026-11-26)

### Features

* **core:** deprecate `ARGOS_PREVIEW_BASE_URL` and the `previewUrl` option ([e480f82](https://github.com/argos-ci/argos-javascript/commit/e480f82fcab8e7a92d4187feb1f568b206243db4))
* report a deployment hosted elsewhere with `argos deploy --url` ([049af81](https://github.com/argos-ci/argos-javascript/commit/049af812c19f12994431163b2be4b9a42443544e))


## [6.9.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.9.2...%40argos-ci%2Fcore%406.9.3) (2026-11-22)

**Note:** Version bump only for package @argos-ci/core





## [6.9.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.9.1...%40argos-ci%2Fcore%406.9.2) (2026-11-19)

**Note:** Version bump only for package @argos-ci/core





## [6.9.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.9.0...%40argos-ci%2Fcore%406.9.1) (2026-11-17)

**Note:** Version bump only for package @argos-ci/core





# [6.9.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.8...%40argos-ci%2Fcore%406.9.0) (2026-11-16)

### Bug Fixes

* **core:** retry the GitHub Actions OIDC token request on 5xx ([d1a584a](https://github.com/argos-ci/argos-javascript/commit/d1a584a8b86a421ee1706ec66a0bfa72c39c2be6))
* **core:** wait for compressed media temp files to be deleted ([96ea33b](https://github.com/argos-ci/argos-javascript/commit/96ea33b06042b1b47f3cf302c04b3a1553dd8663))
* follow the project token API's new defaults ([f7db756](https://github.com/argos-ci/argos-javascript/commit/f7db7561ce73072989480e96b0ca541c86087d01)), closes [argos-ci/argos#2747](https://github.com/argos-ci/argos/issues/2747)

### Features

* name the project on the endpoints a project token uses ([8157a18](https://github.com/argos-ci/argos-javascript/commit/8157a18b38cc7ee58e9cc04614fbfd2c18e64013)), closes [argos-ci/argos#2747](https://github.com/argos-ci/argos/issues/2747)


## [6.8.8](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.7...%40argos-ci%2Fcore%406.8.8) (2026-10-16)

**Note:** Version bump only for package @argos-ci/core





## [6.8.7](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.6...%40argos-ci%2Fcore%406.8.7) (2026-10-04)

**Note:** Version bump only for package @argos-ci/core





## [6.8.6](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.5...%40argos-ci%2Fcore%406.8.6) (2026-09-30)

### Bug Fixes

* **core:** report pull request deployments on the head commit ([#386](https://github.com/argos-ci/argos-javascript/issues/386)) ([536eea3](https://github.com/argos-ci/argos-javascript/commit/536eea3235e0719fdd02040f3756205bdb6bd0cf))


## [6.8.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.4...%40argos-ci%2Fcore%406.8.5) (2026-09-13)

### Bug Fixes

* **core:** stop leaking secrets into debug output (GHSA-28pg-v3hp-9g7f) ([#383](https://github.com/argos-ci/argos-javascript/issues/383)) ([cd59273](https://github.com/argos-ci/argos-javascript/commit/cd59273fe325be6c686e38aad3aad7b2e2adffe6))


## [6.8.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.3...%40argos-ci%2Fcore%406.8.4) (2026-09-11)

### Bug Fixes

* **core:** prevent git option injection via CI branch names (GHSA-v58q-fvq4-9vh4) ([#378](https://github.com/argos-ci/argos-javascript/issues/378)) ([67f24a9](https://github.com/argos-ci/argos-javascript/commit/67f24a907f6779db6916ee8b3c52cbdd97fe586f))


## [6.8.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.2...%40argos-ci%2Fcore%406.8.3) (2026-09-04)

### Bug Fixes

* **core:** identify the test merge from the merge ref, not the payload ([#372](https://github.com/argos-ci/argos-javascript/issues/372)) ([a34cf2e](https://github.com/argos-ci/argos-javascript/commit/a34cf2e65e544f31b0ce203bdce0ca4dd13c2dc7))


## [6.8.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.1...%40argos-ci%2Fcore%406.8.2) (2026-08-26)

### Bug Fixes

* **core:** baseline PR builds against the commit GitHub merged in ([#371](https://github.com/argos-ci/argos-javascript/issues/371)) ([c128da4](https://github.com/argos-ci/argos-javascript/commit/c128da467e9090e987af9d53cb061ef3e2c9f617))
* **core:** read Buildkite builds without a SHA or a pull request ([7ad1571](https://github.com/argos-ci/argos-javascript/commit/7ad1571f386ba5fec910817b1a80ec2450534683))


## [6.8.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.8.0...%40argos-ci%2Fcore%406.8.1) (2026-08-13)

**Note:** Version bump only for package @argos-ci/core





# [6.8.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.7.3...%40argos-ci%2Fcore%406.8.0) (2026-08-11)

### Features

* support media uploads ([4c8577c](https://github.com/argos-ci/argos-javascript/commit/4c8577c08ff1d9681c5b951dc73665cc8b7955c8))


## [6.7.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.7.2...%40argos-ci%2Fcore%406.7.3) (2026-08-08)

**Note:** Version bump only for package @argos-ci/core





## [6.7.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcore%406.7.1...%40argos-ci%2Fcore%406.7.2) (2026-08-02)

**Note:** Version bump only for package @argos-ci/core





## [6.7.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.7.0...@argos-ci/core@6.7.1) (2026-07-31)

**Note:** Version bump only for package @argos-ci/core





# [6.7.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.6.2...@argos-ci/core@6.7.0) (2026-07-25)


### Features

* expose a baseName option to set fallback baselines ([ab26668](https://github.com/argos-ci/argos-javascript/commit/ab26668e3a40ba405e7ca9143c5df9398d47fb73))
* **playwright:** warn when recommended Chromium launch options are missing ([a8f6c55](https://github.com/argos-ci/argos-javascript/commit/a8f6c556362962da57eb0e6d21f18ee2bf622a09))





## [6.6.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.6.1...@argos-ci/core@6.6.2) (2026-07-23)


### Bug Fixes

* **core:** resolve the merge base locally when a ref is missing on origin ([8b16c16](https://github.com/argos-ci/argos-javascript/commit/8b16c1647464e77e8507162e09be5bea1410dc31))





## [6.6.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.6.0...@argos-ci/core@6.6.1) (2026-07-12)

**Note:** Version bump only for package @argos-ci/core





# [6.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.5.3...@argos-ci/core@6.6.0) (2026-07-10)


### Features

* add --skip-if-empty option to argos finalize ([#341](https://github.com/argos-ci/argos-javascript/issues/341)) ([b0c00eb](https://github.com/argos-ci/argos-javascript/commit/b0c00ebe9f9ad5d7248592bc5b89dc7f52bb72bf))





## [6.5.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.5.2...@argos-ci/core@6.5.3) (2026-07-09)

**Note:** Version bump only for package @argos-ci/core





## [6.5.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.5.1...@argos-ci/core@6.5.2) (2026-07-09)

**Note:** Version bump only for package @argos-ci/core





## [6.5.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.5.0...@argos-ci/core@6.5.1) (2026-07-09)

**Note:** Version bump only for package @argos-ci/core





# [6.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.4.0...@argos-ci/core@6.5.0) (2026-07-09)


### Features

* **vitest:** add argosSnapshot for value snapshots anywhere ([0a6201f](https://github.com/argos-ci/argos-javascript/commit/0a6201f7e3ad8f26045c50130978a1aacc8fe6c6))





# [6.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.3.0...@argos-ci/core@6.4.0) (2026-07-01)


### Features

* **core:** resolve baseline from commits when no Git provider ([92a6889](https://github.com/argos-ci/argos-javascript/commit/92a68894aa205369806789d57429d550917c1664))





# [6.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.2.3...@argos-ci/core@6.3.0) (2026-06-29)


### Features

* **core:** split parallel shard uploads too ([4a71d67](https://github.com/argos-ci/argos-javascript/commit/4a71d6798431ff4f111893d391e4d368469c3a1e))
* **core:** split the updateBuild request to avoid PayloadTooLargeError ([b2babd5](https://github.com/argos-ci/argos-javascript/commit/b2babd5da22a8526914068ab6639d94f0facb04e))





## [6.2.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.2.2...@argos-ci/core@6.2.3) (2026-06-26)


### Bug Fixes

* don't treat empty ARGOS_SUBSET/ARGOS_PARALLEL env as enabled ([8134950](https://github.com/argos-ci/argos-javascript/commit/8134950565288a3184adf4279d26674b5089b2d3))





## [6.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.2.1...@argos-ci/core@6.2.2) (2026-06-23)


### Bug Fixes

* retry git fetch on lock contention ([b56137b](https://github.com/argos-ci/argos-javascript/commit/b56137b86ba88874b1229b0f32f94b7668dc61ae))
* surface HTTP status and raw body in API errors ([6c465a3](https://github.com/argos-ci/argos-javascript/commit/6c465a345ae95a3e20240653a4749831f3b94d79))





## [6.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.2.0...@argos-ci/core@6.2.1) (2026-06-21)


### Bug Fixes

* **core:** prevent OS command injection via CI branch names (GHSA-4x45-gxvp-6283) ([#319](https://github.com/argos-ci/argos-javascript/issues/319)) ([8355f3a](https://github.com/argos-ci/argos-javascript/commit/8355f3af3be3f4fe361d58a688d21535cf672717))





# [6.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.1.1...@argos-ci/core@6.2.0) (2026-06-20)


### Features

* **core:** allow specifying a project for tokenless authentication ([#318](https://github.com/argos-ci/argos-javascript/issues/318)) ([2fd3b58](https://github.com/argos-ci/argos-javascript/commit/2fd3b585ce7356e1a43e480243c758a5de2b92f6))
* **core:** surface S3 error details on upload failure ([#316](https://github.com/argos-ci/argos-javascript/issues/316)) ([d913ac8](https://github.com/argos-ci/argos-javascript/commit/d913ac8935d9e54993cef22368cc5f45d3e3204d))





## [6.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.1.0...@argos-ci/core@6.1.1) (2026-06-10)


### Bug Fixes

* **core:** chunk image processing to reduce memory pressure ([#315](https://github.com/argos-ci/argos-javascript/issues/315)) ([6e0f17c](https://github.com/argos-ci/argos-javascript/commit/6e0f17c4d80725717ff09d233241acb73fc90028))





# [6.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.0.3...@argos-ci/core@6.1.0) (2026-05-28)


### Features

* **core:** allow to upload text to be compared by Argos ([#313](https://github.com/argos-ci/argos-javascript/issues/313)) ([5bb0f3c](https://github.com/argos-ci/argos-javascript/commit/5bb0f3c17a228eef2a9fe5db616eb76e4e05daaf))





## [6.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.0.2...@argos-ci/core@6.0.3) (2026-05-26)

**Note:** Version bump only for package @argos-ci/core





## [6.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.0.1...@argos-ci/core@6.0.2) (2026-05-21)


### Bug Fixes

* **tokenless:** fix tokenless with push event ([60b3cd7](https://github.com/argos-ci/argos-javascript/commit/60b3cd76c823497489dfc2432d4ca4a05fc552d2))





## [6.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@6.0.0...@argos-ci/core@6.0.1) (2026-05-20)

**Note:** Version bump only for package @argos-ci/core





# [6.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.3.1...@argos-ci/core@6.0.0) (2026-05-11)


### Features

* make GitHub tokenless auth more secure ([#301](https://github.com/argos-ci/argos-javascript/issues/301)) ([41b62d0](https://github.com/argos-ci/argos-javascript/commit/41b62d01df05cae2fb5d6145b4f62ccb65aebc4e))
* require Node.js v22+ ([460a431](https://github.com/argos-ci/argos-javascript/commit/460a431ffb003a743bfab8af6e8451da45483bfd))
* support GitHub Actions OIDC authentication ([#296](https://github.com/argos-ci/argos-javascript/issues/296)) ([a8956ce](https://github.com/argos-ci/argos-javascript/commit/a8956ce7a9ff37f3ccbc3440b811083ada675daf))


### BREAKING CHANGES

* Node.js 22+ required





## [5.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.3.0...@argos-ci/core@5.3.1) (2026-05-03)


### Bug Fixes

* **upload:** fix upload error with some undici version ([#294](https://github.com/argos-ci/argos-javascript/issues/294)) ([418646b](https://github.com/argos-ci/argos-javascript/commit/418646bd19ffd78f79dcf6cf83156b91c43d1c69))





# [5.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.2.1...@argos-ci/core@5.3.0) (2026-05-02)


### Features

* **deploy:** allow to deploy a static build ([#292](https://github.com/argos-ci/argos-javascript/issues/292)) ([4f1cfa9](https://github.com/argos-ci/argos-javascript/commit/4f1cfa9db40cef760779b553b622524abcf6b199))
* **deploy:** finalize deploy command ([#293](https://github.com/argos-ci/argos-javascript/issues/293)) ([5d29a15](https://github.com/argos-ci/argos-javascript/commit/5d29a153a04bdac28310d1f14f90dadbad7a7115))





## [5.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.2.0...@argos-ci/core@5.2.1) (2026-04-17)

**Note:** Version bump only for package @argos-ci/core





# [5.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.1.3...@argos-ci/core@5.2.0) (2026-03-29)


### Features

* **merge-queue:** support custom merge queue systems ([#280](https://github.com/argos-ci/argos-javascript/issues/280)) ([05a253c](https://github.com/argos-ci/argos-javascript/commit/05a253c2495f7f1ffc124148b77fb965b2928b9d))





## [5.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.1.2...@argos-ci/core@5.1.3) (2026-03-27)

**Note:** Version bump only for package @argos-ci/core





## [5.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.1.1...@argos-ci/core@5.1.2) (2026-03-18)

**Note:** Version bump only for package @argos-ci/core





## [5.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.1.0...@argos-ci/core@5.1.1) (2026-02-20)


### Bug Fixes

* **github:** fix commit in "pull_request_target" event ([da07b9e](https://github.com/argos-ci/argos-javascript/commit/da07b9ea887b118c7bc91f75c9673971c650d77f))





# [5.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.0.4...@argos-ci/core@5.1.0) (2026-01-31)


### Features

* add `subset` option ([191d6ce](https://github.com/argos-ci/argos-javascript/commit/191d6ce2516e52cc5e94def3ca74e7b86c657147))





## [5.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.0.3...@argos-ci/core@5.0.4) (2026-01-13)

**Note:** Version bump only for package @argos-ci/core





## [5.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.0.2...@argos-ci/core@5.0.3) (2025-12-15)

**Note:** Version bump only for package @argos-ci/core





## [5.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.0.1...@argos-ci/core@5.0.2) (2025-12-14)


### Bug Fixes

* **merge-queue:** extract PR in "merge_group" event ([e9d635c](https://github.com/argos-ci/argos-javascript/commit/e9d635c2392b7e504641da58586c26a0bd3d78f1))





## [5.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@5.0.0...@argos-ci/core@5.0.1) (2025-12-14)


### Bug Fixes

* **core:** add "mergeQueue" to schema ([523f613](https://github.com/argos-ci/argos-javascript/commit/523f61318ce407e8ea600a30443cdd30ebc817ed))





# [5.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.5.0...@argos-ci/core@5.0.0) (2025-12-13)


### Features

* **core:** add support for GitHub merge queue ([d5488c8](https://github.com/argos-ci/argos-javascript/commit/d5488c845bb6c64f2b58f950ca0e755db87afab1))
* separate skip command ([de8d4cf](https://github.com/argos-ci/argos-javascript/commit/de8d4cf1dc084eb16812d6f652b201251f9bc7b0))


### BREAKING CHANGES

* - `@argos-ci/cli`: `argos upload --skipped` is now `argos skip`
- `@argos-ci/core`: `upload` no longer accepts `skipped` option, a new
  `skip` method has been added instead





# [4.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.4.0...@argos-ci/core@4.5.0) (2025-11-03)


### Bug Fixes

* **git:** improve Git behaviour on local repo ([591c476](https://github.com/argos-ci/argos-javascript/commit/591c47607beddeaa4e2e4873163a27767f81c339))


### Features

* **playwright:** support aria snapshots ([06fe7df](https://github.com/argos-ci/argos-javascript/commit/06fe7df8f2080146c1c3c01085fe7712555e3cd5))





# [4.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.3.1...@argos-ci/core@4.4.0) (2025-10-30)


### Features

* **storybook:** support Storybook v10 and Vitest 4 ([f988c7e](https://github.com/argos-ci/argos-javascript/commit/f988c7e4ecafb96a4a00be9389e1add505860df8)), closes [#239](https://github.com/argos-ci/argos-javascript/issues/239)





## [4.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.3.0...@argos-ci/core@4.3.1) (2025-10-24)


### Bug Fixes

* **vercel:** fix getting pull request on Vercel repo dispatch ([17e4b96](https://github.com/argos-ci/argos-javascript/commit/17e4b96e092a2b2deb7fd158a5bfcaed1e3c06fe))





# [4.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.2.0...@argos-ci/core@4.3.0) (2025-10-24)


### Features

* **vercel:** support Vercel "repository_dispatch" events ([44b368b](https://github.com/argos-ci/argos-javascript/commit/44b368bdab5f3fd29eb38f1c8d5d5f231e17364d))





# [4.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.1.6...@argos-ci/core@4.2.0) (2025-10-05)


### Features

* **skip:** allow to mark a build as skipped ([5cd48f3](https://github.com/argos-ci/argos-javascript/commit/5cd48f3395d784e0fdca1c77850d16b86ae28f70))





## [4.1.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.1.5...@argos-ci/core@4.1.6) (2025-09-27)


### Bug Fixes

* **tokenless:** fix tokenless auth with forked PR ([375c16e](https://github.com/argos-ci/argos-javascript/commit/375c16e51bd2977b6066ade5309ed01c27cad956))





## [4.1.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.1.4...@argos-ci/core@4.1.5) (2025-09-17)


### Bug Fixes

* **config:** fix setting parallel mode from environment vars ([fc25216](https://github.com/argos-ci/argos-javascript/commit/fc252168e6886cc47cd0d80fada00e4b39ddb871)), closes [#1825](https://github.com/argos-ci/argos-javascript/issues/1825)





## [4.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.1.3...@argos-ci/core@4.1.4) (2025-09-11)


### Bug Fixes

* **core:** improve message when branch and commit is missing ([3b8721e](https://github.com/argos-ci/argos-javascript/commit/3b8721ef19f20531c89119ed907020548eb51001))





## [4.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.1.2...@argos-ci/core@4.1.3) (2025-09-09)


### Bug Fixes

* **config:** local config is prioritary over environment variables ([6acec21](https://github.com/argos-ci/argos-javascript/commit/6acec2110ae3ad3363f0b8cf3012e40318c9eaa1))





## [4.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.1.1...@argos-ci/core@4.1.2) (2025-08-27)


### Bug Fixes

* **config:** fix `parallelTotal` and `parallelIndex` validation ([3d64c32](https://github.com/argos-ci/argos-javascript/commit/3d64c32098638ac3351019d6a54817f965b549f2))





## [4.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.1.0...@argos-ci/core@4.1.1) (2025-08-26)


### Bug Fixes

* **config:** improve parallel validation ([26d4f35](https://github.com/argos-ci/argos-javascript/commit/26d4f35ed364457d46afc5fc91225fdeb565c320))





# [4.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.0.3...@argos-ci/core@4.1.0) (2025-08-22)


### Features

* **core:** retry network errors ([8dad001](https://github.com/argos-ci/argos-javascript/commit/8dad001ebc5dd83ed6286a1300fef5303a00857f))





## [4.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.0.2...@argos-ci/core@4.0.3) (2025-08-16)

**Note:** Version bump only for package @argos-ci/core





## [4.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.0.1...@argos-ci/core@4.0.2) (2025-08-13)


### Bug Fixes

* **git:** fix merge base error ([b5fd2d6](https://github.com/argos-ci/argos-javascript/commit/b5fd2d68a99636d4e658c347252e461d34f6d82b))





## [4.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@4.0.0...@argos-ci/core@4.0.1) (2025-08-11)


### Bug Fixes

* **github:** fix tokenless auth ([660e80f](https://github.com/argos-ci/argos-javascript/commit/660e80f880dd626a6aef56c58d000b35fe00b713)), closes [#216](https://github.com/argos-ci/argos-javascript/issues/216)





# [4.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@3.2.3...@argos-ci/core@4.0.0) (2025-08-02)


### Features

* remove dependency to axios ([dee8fcb](https://github.com/argos-ci/argos-javascript/commit/dee8fcb274cc317cd914c02936fb39633a4387aa))
* require Node.js > 20 ([c894a82](https://github.com/argos-ci/argos-javascript/commit/c894a82c1b51acfced9892b32b31ebbf699282ca))


### BREAKING CHANGES

* Node.js v20 or higher is now required





## [3.2.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@3.2.2...@argos-ci/core@3.2.3) (2025-08-02)

**Note:** Version bump only for package @argos-ci/core





## [3.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@3.2.1...@argos-ci/core@3.2.2) (2025-08-01)

**Note:** Version bump only for package @argos-ci/core





## [3.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@3.2.0...@argos-ci/core@3.2.1) (2025-07-14)

**Note:** Version bump only for package @argos-ci/core





# [3.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@3.1.1...@argos-ci/core@3.2.0) (2025-05-15)


### Features

* add debug info for merge base ([a385a2c](https://github.com/argos-ci/argos-javascript/commit/a385a2c18ffc51c4284038e90876b71036063055))





## [3.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@3.1.0...@argos-ci/core@3.1.1) (2025-03-25)

**Note:** Version bump only for package @argos-ci/core





# [3.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@3.0.0...@argos-ci/core@3.1.0) (2025-01-18)


### Features

* support preview URL ([cb541de](https://github.com/argos-ci/argos-javascript/commit/cb541de9b1d75fcb797066578cc3cfe6e8d1d886))





# [3.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.12.0...@argos-ci/core@3.0.0) (2025-01-14)


### Features

* improve the resize algorithm ([29aa0e3](https://github.com/argos-ci/argos-javascript/commit/29aa0e3ea11ba4d8c3e6365e2cb2900149eded5b))


### BREAKING CHANGES

* If you use large screenshots, images could be resized resulting in potential changes detection.





# [2.12.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.11.1...@argos-ci/core@2.12.0) (2024-12-03)


### Features

* **github-actions:** improve algorithm to find pull request ([ef188fb](https://github.com/argos-ci/argos-javascript/commit/ef188fbb4ed83bc080a54fda5aa945a4ddfb757b))





## [2.11.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.11.0...@argos-ci/core@2.11.1) (2024-12-03)

**Note:** Version bump only for package @argos-ci/core





# [2.11.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.10.0...@argos-ci/core@2.11.0) (2024-11-20)


### Features

* increase max-screenshot size ([1f5d6c3](https://github.com/argos-ci/argos-javascript/commit/1f5d6c36f7346646b9a9686f419a78fe55d90e59))





# [2.10.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.9.2...@argos-ci/core@2.10.0) (2024-10-27)


### Features

* allow to customization stabilization options ([073c081](https://github.com/argos-ci/argos-javascript/commit/073c081228c6ef8f4bfed84a1caee6b44e6ae642))





## [2.9.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.9.1...@argos-ci/core@2.9.2) (2024-10-25)

**Note:** Version bump only for package @argos-ci/core





## [2.9.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.9.0...@argos-ci/core@2.9.1) (2024-10-21)

**Note:** Version bump only for package @argos-ci/core





# [2.9.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.8.2...@argos-ci/core@2.9.0) (2024-10-11)


### Bug Fixes

* use pr base branch if available for no remote content access mode ([0e7e888](https://github.com/argos-ci/argos-javascript/commit/0e7e888715f12c9196258d1cbac1b352891d95b5))


### Features

* **no-access:** send a list of commits ([8d36568](https://github.com/argos-ci/argos-javascript/commit/8d36568c01b30aaf5fc80d27b08d63c7f6d3ab7d))





## [2.8.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.8.1...@argos-ci/core@2.8.2) (2024-10-08)


### Bug Fixes

* display error messages from API ([#152](https://github.com/argos-ci/argos-javascript/issues/152)) ([44def81](https://github.com/argos-ci/argos-javascript/commit/44def8170d62553695724448fb0a2748c0b77b6d))





## [2.8.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.8.0...@argos-ci/core@2.8.1) (2024-09-08)


### Bug Fixes

* fix common js finalize & readConfig ([10f67bc](https://github.com/argos-ci/argos-javascript/commit/10f67bc78d03b4537053c5210992d487e6ed2f1e))





# [2.8.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.7.0...@argos-ci/core@2.8.0) (2024-09-02)


### Features

* collect test report infos in cypress and playwright ([bc275a2](https://github.com/argos-ci/argos-javascript/commit/bc275a2ad1230bfd9a1aba9d85f86b780333f4a9))





# [2.7.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.6.0...@argos-ci/core@2.7.0) (2024-09-01)


### Features

* improve error handling ([baed0ef](https://github.com/argos-ci/argos-javascript/commit/baed0ef5a04386444ebcc5e3d734d6c7d3dc92db))





# [2.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.5.1...@argos-ci/core@2.6.0) (2024-08-31)


### Features

* add finalize command ([53ce57d](https://github.com/argos-ci/argos-javascript/commit/53ce57d7bec003368575495e05781a31698b2816))





## 2.5.1 (2024-08-29)


### Bug Fixes

* fix branch fetching on CircleCI ([2ae4b37](https://github.com/argos-ci/argos-javascript/commit/2ae4b3722b6699a19b10b375f770d5198170812c))





# [2.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.4.1...@argos-ci/core@2.5.0) (2024-08-24)


### Features

* support no-content access ([85f8491](https://github.com/argos-ci/argos-javascript/commit/85f8491a4191cc9f129d58ed0a80424f0c5c03e7))





## [2.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.4.0...@argos-ci/core@2.4.1) (2024-07-31)

**Note:** Version bump only for package @argos-ci/core





# [2.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.3.0...@argos-ci/core@2.4.0) (2024-07-08)


### Features

* allow to specify a threshold to control diff sensitivity ([820bb30](https://github.com/argos-ci/argos-javascript/commit/820bb3090c72607588d2f5c0829aa50f9a947de3))
* support Playwright --repeat-each option ([3a7087f](https://github.com/argos-ci/argos-javascript/commit/3a7087f5ff208e5d8a7e503005352cc0f5210ee7))





# [2.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.2.0...@argos-ci/core@2.3.0) (2024-06-16)


### Features

* compatibility to granular GitHub Actions jobs retries ([ac954dc](https://github.com/argos-ci/argos-javascript/commit/ac954dc896b538efe4a73db70a5320de9fed0a4a))





# [2.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.1.0...@argos-ci/core@2.2.0) (2024-05-04)


### Features

* **mode:** add "mode" support ([#126](https://github.com/argos-ci/argos-javascript/issues/126)) ([91a53b6](https://github.com/argos-ci/argos-javascript/commit/91a53b6732d99eb95807b1b8d20c061e45a87951))





# [2.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@2.0.0...@argos-ci/core@2.1.0) (2024-04-15)


### Features

* **gitlab:** gitlab status updater ([#124](https://github.com/argos-ci/argos-javascript/issues/124)) ([b62e4bb](https://github.com/argos-ci/argos-javascript/commit/b62e4bbe0c3b6cedca5cf1c2f18e510f27b17159))





# [2.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.5.5...@argos-ci/core@2.0.0) (2024-04-05)


### Features

* upgrade dependencies ([dd66e29](https://github.com/argos-ci/argos-javascript/commit/dd66e29986fab384557e9be74ee5c8e8aad72d82))


### BREAKING CHANGES

* Node.js v18 or higher is required.





## [1.5.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.5.4...@argos-ci/core@1.5.5) (2024-03-15)

**Note:** Version bump only for package @argos-ci/core





## [1.5.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.5.3...@argos-ci/core@1.5.4) (2024-02-15)

**Note:** Version bump only for package @argos-ci/core





## [1.5.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.5.2...@argos-ci/core@1.5.3) (2024-02-03)


### Bug Fixes

* **config:** fix config resolution ([fa9a521](https://github.com/argos-ci/argos-javascript/commit/fa9a521e54ffdb4200acd8f70b54a3c26b8efeec))





## [1.5.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.5.1...@argos-ci/core@1.5.2) (2024-02-02)

**Note:** Version bump only for package @argos-ci/core





## [1.5.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.5.0...@argos-ci/core@1.5.1) (2024-01-25)


### Bug Fixes

* **github:** fix running from "deployment_status" ([#106](https://github.com/argos-ci/argos-javascript/issues/106)) ([cc15807](https://github.com/argos-ci/argos-javascript/commit/cc1580743bd84342090bafbe13405a135dc09300))





# [1.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.4.1...@argos-ci/core@1.5.0) (2024-01-24)


### Features

* **ci:** support running on "deployment_status" event ([#105](https://github.com/argos-ci/argos-javascript/issues/105)) ([893636f](https://github.com/argos-ci/argos-javascript/commit/893636f8ea9626a06344dc4cd02771a41527142c))





## [1.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.4.0...@argos-ci/core@1.4.1) (2024-01-08)


### Bug Fixes

* improve error message while optimizing images ([#101](https://github.com/argos-ci/argos-javascript/issues/101)) ([c167d95](https://github.com/argos-ci/argos-javascript/commit/c167d95a9774d8b2ee677cf2d63a8b123b491189))





# [1.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.3.0...@argos-ci/core@1.4.0) (2023-12-27)


### Features

* **cypress:** simplify setup ([de75af6](https://github.com/argos-ci/argos-javascript/commit/de75af62ba57a7cb9512435dd4c494fbfa42c927))





# [1.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.2.1...@argos-ci/core@1.3.0) (2023-11-24)


### Features

* **ci:** support Bitrise CI ([#89](https://github.com/argos-ci/argos-javascript/issues/89)) ([98c8359](https://github.com/argos-ci/argos-javascript/commit/98c83595f4710e865cbeccdac3686fcf85b53908))





## [1.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.2.0...@argos-ci/core@1.2.1) (2023-11-09)


### Bug Fixes

* **playwright:** fix trace upload ([aa4f9c3](https://github.com/argos-ci/argos-javascript/commit/aa4f9c394d3349ce6dc42d5e5b8f05932f9b4098))





# [1.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.1.0...@argos-ci/core@1.2.0) (2023-11-07)


### Features

* **playwright:** support playwright trace ([d194e04](https://github.com/argos-ci/argos-javascript/commit/d194e0449cff224b4b9f984ca9ac0bdb8c130394))





# [1.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@1.0.0...@argos-ci/core@1.1.0) (2023-11-03)


### Features

* **playwright:** sharding support ([a495905](https://github.com/argos-ci/argos-javascript/commit/a49590517e9668ae007dca486302f79bca37ed28))





# [0.12.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.11.1...@argos-ci/core@0.12.0) (2023-09-18)


### Features

* allow to specify ref branch & ref commit ([a6c4ee3](https://github.com/argos-ci/argos-javascript/commit/a6c4ee3d5eda68c2b224c385f7aaa32c565f2c8f))





## [0.11.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.11.0...@argos-ci/core@0.11.1) (2023-09-10)


### Bug Fixes

* **cli:** fix --token usage in CLI ([673dda3](https://github.com/argos-ci/argos-javascript/commit/673dda34da12dacd378ee5035844730094a8667e))





# [0.11.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.10.0...@argos-ci/core@0.11.0) (2023-09-09)


### Features

* modernize project ([43c9975](https://github.com/argos-ci/argos-javascript/commit/43c9975441ea49038851259db2bec314aa9f1df9))


### BREAKING CHANGES

* Require Node.js v16





# [0.10.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.9.0...@argos-ci/core@0.10.0) (2023-09-09)


### Features

* **gitlab:** support gitlab ci ([8f9e7b8](https://github.com/argos-ci/argos-javascript/commit/8f9e7b8ea7bc05074ad45b9b8c697ebfcc4f30d8))





# [0.9.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.8.1...@argos-ci/core@0.9.0) (2023-07-14)


### Features

* **core:** send prHeadCommit at build creation ([bcd0fa7](https://github.com/argos-ci/argos-javascript/commit/bcd0fa71479f3590c1cbc31cfcf11fab00ab68f5)), closes [#50](https://github.com/argos-ci/argos-javascript/issues/50)





## [0.8.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.8.0...@argos-ci/core@0.8.1) (2023-07-11)


### Bug Fixes

* fix external dependencies ([8a25fe1](https://github.com/argos-ci/argos-javascript/commit/8a25fe14be0b393cb9d99bbc55f35a7a00e92449))





# [0.8.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.7.3...@argos-ci/core@0.8.0) (2023-02-12)


### Features

* **core:** split upload in chunks ([2c1917e](https://github.com/argos-ci/argos-javascript/commit/2c1917e65c73eb49b8c6011bad6b3823bdec327b))





## [0.7.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.7.2...@argos-ci/core@0.7.3) (2023-01-18)

### Bug Fixes

- **github-actions:** better commit & branch detection ([2131752](https://github.com/argos-ci/argos-javascript/commit/21317527ba61848f43221f02e8dc1ef5827601a0))

## [0.7.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.7.1...@argos-ci/core@0.7.2) (2023-01-09)

### Bug Fixes

- better CI handling, specially Buildkite ([b6bc04c](https://github.com/argos-ci/argos-javascript/commit/b6bc04c43c3b0d5db88744495f0c5115faca5ad6))

## [0.7.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.7.0...@argos-ci/core@0.7.1) (2023-01-08)

### Bug Fixes

- add ARGOS_PR_NUMBER, remove --pull-request arg ([362bd57](https://github.com/argos-ci/argos-javascript/commit/362bd5725334ebaca2ce66a0bfabc3f8206dce74))
- **core:** branch is now required ([840aec6](https://github.com/argos-ci/argos-javascript/commit/840aec63cece1dee589c90cb2bf0fd63563f17b5))
- make ARGOS\_ environment variables prioritary ([b8e0ea7](https://github.com/argos-ci/argos-javascript/commit/b8e0ea7f6be7e381a0faeaf23892f39873425adb))

# [0.7.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.6.2...@argos-ci/core@0.7.0) (2023-01-04)

### Bug Fixes

- options overrides ci ([047d865](https://github.com/argos-ci/argos-javascript/commit/047d865e2d5638c3021010ca9fd928f93eb2f1b0))

### Features

- add buildkite pr number ([0111827](https://github.com/argos-ci/argos-javascript/commit/01118275e58d41abb6826d9a650a030cc9adee9c))
- add circle pr number ([4512cd9](https://github.com/argos-ci/argos-javascript/commit/4512cd93c253e5bd2737b720464e72aa0db07f81))
- add github pr number ([61c455d](https://github.com/argos-ci/argos-javascript/commit/61c455d35d18b841979430f69b2d17375b31bf37))
- add prNumber option ([6ae3824](https://github.com/argos-ci/argos-javascript/commit/6ae38249c1cbe4901d464925f92982104cbc73df))
- add travis pr number ([4b1aad8](https://github.com/argos-ci/argos-javascript/commit/4b1aad81977cc4423e3735f8ab0f4049fb5b8da9))

## [0.6.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.6.1...@argos-ci/core@0.6.2) (2022-12-10)

**Note:** Version bump only for package @argos-ci/core

## [0.6.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.6.0...@argos-ci/core@0.6.1) (2022-11-23)

### Bug Fixes

- stabilize axios version ([2a1d487](https://github.com/argos-ci/argos-javascript/commit/2a1d487756d01bfc93ae2371cf361c96c5d087b9))

# [0.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.5.1...@argos-ci/core@0.6.0) (2022-11-23)

### Features

- **cli:** log stack when an error occurs ([0c47590](https://github.com/argos-ci/argos-javascript/commit/0c47590879fbff1ab6ae9ca01390bc14059e3c91))

## [0.5.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.5.0...@argos-ci/core@0.5.1) (2022-10-15)

### Bug Fixes

- **ci:** fix repository detection in GitHub Actions ([46ed1b9](https://github.com/argos-ci/argos-javascript/commit/46ed1b99228c8e2d9c17b698b0f0c39f813fd0ca))

# [0.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.4.1...@argos-ci/core@0.5.0) (2022-10-15)

### Features

- github tokenless strategy ([8ee6251](https://github.com/argos-ci/argos-javascript/commit/8ee625172b27ca4b35fe75da24dd4ae6cbac6613))
- **tokenless:** add runId to github token ([4d18900](https://github.com/argos-ci/argos-javascript/commit/4d189005c42211d3a4c6b61b76e99c84b80a7965))

## [0.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.4.0...@argos-ci/core@0.4.1) (2022-09-14)

### Bug Fixes

- **core:** fix branch detection on CircleCI ([24549b1](https://github.com/argos-ci/argos-javascript/commit/24549b19ad026e24fd5a1235f23a164c1d8f077f))

# [0.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.3.0...@argos-ci/core@0.4.0) (2022-09-07)

### Bug Fixes

- **core:** use correct content-type for image ([22625c0](https://github.com/argos-ci/argos-javascript/commit/22625c0faa6562946298fe0850a1b24b4bd44715))

### Features

- **core:** optimize compression ([d27e96b](https://github.com/argos-ci/argos-javascript/commit/d27e96b0b8edd1d87d6774b9b9fbfd0f0e225bd9))

# [0.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.2.0...@argos-ci/core@0.3.0) (2022-09-06)

### Features

- allow Node.js v14 ([3dff9a8](https://github.com/argos-ci/argos-javascript/commit/3dff9a8656e24dea5cc9d7fa659a114c6f5f7b29))

# [0.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/core@0.1.0...@argos-ci/core@0.2.0) (2022-08-25)

### Bug Fixes

- **upload:** handle same screenshots ([cfb8895](https://github.com/argos-ci/argos-javascript/commit/cfb88956a1af518ec8be86998998410bbafa06ed))

### Features

- **core:** improve errors ([49360d8](https://github.com/argos-ci/argos-javascript/commit/49360d85350c2963567c53d297da3e5bca8d0c5c))

# 0.1.0 (2022-08-24)

### Features

- **cli:** setup cli package ([4f589a5](https://github.com/argos-ci/argos-javascript/commit/4f589a5c7e1355e05f82174424e8d3eab8875a0f))
- **core:** create @argos-ci/core package ([2a5f35d](https://github.com/argos-ci/argos-javascript/commit/2a5f35dab0f638922fbd72a9483ab020db1cee82))
- **core:** finalize core package ([a832d13](https://github.com/argos-ci/argos-javascript/commit/a832d139cfa3a3dc5b16966c81b65a18ae98a487))
