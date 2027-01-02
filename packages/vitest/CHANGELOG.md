# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [0.14.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.14.3...%40argos-ci%2Fvitest%400.14.4) (2027-01-02)

**Note:** Version bump only for package @argos-ci/vitest





## [0.14.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.14.2...%40argos-ci%2Fvitest%400.14.3) (2026-12-31)

### Bug Fixes

* support Storybook 11.1.1 and later ([c1b201b](https://github.com/argos-ci/argos-javascript/commit/c1b201b1713d41b4e4065880e160cd57f8142335))
* **vitest:** send the test status with the build ([b8d19bc](https://github.com/argos-ci/argos-javascript/commit/b8d19bcebb9b1683c8bf3059cf6045fd5bf8fb93))


## [0.14.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.14.1...%40argos-ci%2Fvitest%400.14.2) (2026-12-24)

### Bug Fixes

* keep browser captures in the configured root ([f8a3e7a](https://github.com/argos-ci/argos-javascript/commit/f8a3e7a3e510c73ac0c3bc2780cb848d2e0cc32c))
* **vitest:** reject a snapshot extension that is not a file extension ([01582de](https://github.com/argos-ci/argos-javascript/commit/01582dee58aa34a5b94fadf4b2f116ab93dc7b46))


## [0.14.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.14.0...%40argos-ci%2Fvitest%400.14.1) (2026-12-18)

**Note:** Version bump only for package @argos-ci/vitest





# [0.14.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.13.1...%40argos-ci%2Fvitest%400.14.0) (2026-12-17)

### Bug Fixes

* **vitest:** add one reporter when each project creates its own plugin ([f0d20d0](https://github.com/argos-ci/argos-javascript/commit/f0d20d0409446a296699acfde8b0030a4e5fdf55))
* **vitest:** upload one test report per run ([6c55b82](https://github.com/argos-ci/argos-javascript/commit/6c55b8217bd8fe83f9d5dc8ef555f61e60f97530))
* **vitest:** upload test reports when balancing without uploadToArgos ([4ab1c0d](https://github.com/argos-ci/argos-javascript/commit/4ab1c0dfe2f354cd791be5c0e36928513e6a7750))

### Features

* **storybook:** balance shards with Argos durations ([05679e4](https://github.com/argos-ci/argos-javascript/commit/05679e42154dd0e5db0d18a8062e28c67120edac))


## [0.13.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.13.0...%40argos-ci%2Fvitest%400.13.1) (2026-12-16)

**Note:** Version bump only for package @argos-ci/vitest





# [0.13.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.12.5...%40argos-ci%2Fvitest%400.13.0) (2026-12-16)

### Bug Fixes

* balance shards only when every shard can ([ca29d75](https://github.com/argos-ci/argos-javascript/commit/ca29d75b0c06527e3df291c51afb46bb29676a64))

### Features

* **vitest:** balance shards with Argos durations ([97b928c](https://github.com/argos-ci/argos-javascript/commit/97b928c8c7025a8bff14ae7713b36bafc7d02896))
* **vitest:** upload a test report from CI ([57474b0](https://github.com/argos-ci/argos-javascript/commit/57474b039ac1b1724a8661df871c47dd40bb8db5))


## [0.12.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.12.4...%40argos-ci%2Fvitest%400.12.5) (2026-12-15)

**Note:** Version bump only for package @argos-ci/vitest





## [0.12.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.12.3...%40argos-ci%2Fvitest%400.12.4) (2026-12-14)

**Note:** Version bump only for package @argos-ci/vitest





## [0.12.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.12.2...%40argos-ci%2Fvitest%400.12.3) (2026-12-06)

**Note:** Version bump only for package @argos-ci/vitest





## [0.12.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.12.1...%40argos-ci%2Fvitest%400.12.2) (2026-12-02)

**Note:** Version bump only for package @argos-ci/vitest





## [0.12.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.12.0...%40argos-ci%2Fvitest%400.12.1) (2026-12-02)

**Note:** Version bump only for package @argos-ci/vitest





# [0.12.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.11.5...%40argos-ci%2Fvitest%400.12.0) (2026-12-01)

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


## [0.11.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.11.4...%40argos-ci%2Fvitest%400.11.5) (2026-12-01)

**Note:** Version bump only for package @argos-ci/vitest





## [0.11.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.11.3...%40argos-ci%2Fvitest%400.11.4) (2026-11-30)

**Note:** Version bump only for package @argos-ci/vitest





## [0.11.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.11.2...%40argos-ci%2Fvitest%400.11.3) (2026-11-26)

**Note:** Version bump only for package @argos-ci/vitest





## [0.11.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.11.1...%40argos-ci%2Fvitest%400.11.2) (2026-11-22)

**Note:** Version bump only for package @argos-ci/vitest





## [0.11.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.11.0...%40argos-ci%2Fvitest%400.11.1) (2026-11-19)

**Note:** Version bump only for package @argos-ci/vitest





# [0.11.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.10.0...%40argos-ci%2Fvitest%400.11.0) (2026-11-17)

### Bug Fixes

* **vitest:** upload once when Vitest runs several browsers ([874e055](https://github.com/argos-ci/argos-javascript/commit/874e05584405660df6a82a22a97dc0a5b2118919))

### Features

* add a `description` option to screenshots ([c4e6c95](https://github.com/argos-ci/argos-javascript/commit/c4e6c955160e6152fca072bb32099828d92a5a7b))
* **vitest:** name captures per browser when running several browsers ([bf55a8e](https://github.com/argos-ci/argos-javascript/commit/bf55a8eae4ecf673eb368ad5b9990022584e3453))


# [0.10.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.9.0...%40argos-ci%2Fvitest%400.10.0) (2026-11-16)

### Features

* add a `padding` option to element screenshots ([8eba107](https://github.com/argos-ci/argos-javascript/commit/8eba107e310fb8dfec99bb35ee5cff3a220867de))


# [0.9.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.8.1...%40argos-ci%2Fvitest%400.9.0) (2026-10-21)

### Features

* accept selectors in the Playwright and Vitest `mask` option ([586e091](https://github.com/argos-ci/argos-javascript/commit/586e091b6541cc3883ae86315fe478597ae6dc5b))
* add `hide` and `remove` screenshot options ([971e056](https://github.com/argos-ci/argos-javascript/commit/971e056c57596d4927d8be5e6b3d2e5367af6cf8))


## [0.8.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.8.0...%40argos-ci%2Fvitest%400.8.1) (2026-10-16)

**Note:** Version bump only for package @argos-ci/vitest





# [0.8.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.7.1...%40argos-ci%2Fvitest%400.8.0) (2026-10-04)

### Bug Fixes

* **vitest:** harden the detection of Storybook stories ([38c9bd4](https://github.com/argos-ci/argos-javascript/commit/38c9bd4b048282dd63c5e230f4af7d99257e7611))
* **vitest:** make argosScreenshot and auto-naming work on Vitest 4.0 ([#390](https://github.com/argos-ci/argos-javascript/issues/390)) ([ad112ad](https://github.com/argos-ci/argos-javascript/commit/ad112ad4d3200da38d7efd7ac88cbe8fafc91aaa))
* **vitest:** report object retry options as a retry count ([#391](https://github.com/argos-ci/argos-javascript/issues/391)) ([921c141](https://github.com/argos-ci/argos-javascript/commit/921c141b3688cf87a75a73db53a8897d0413e4d7))

### Features

* **vitest:** report screenshots of Storybook stories as Storybook ([6d2f477](https://github.com/argos-ci/argos-javascript/commit/6d2f477b724471bd1a5c3e199a3af81593e94447))


## [0.7.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.7.0...%40argos-ci%2Fvitest%400.7.1) (2026-09-30)

**Note:** Version bump only for package @argos-ci/vitest





# [0.7.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.6.1...%40argos-ci%2Fvitest%400.7.0) (2026-09-13)

### Features

* **storybook:** support Storybook 11 ([#381](https://github.com/argos-ci/argos-javascript/issues/381)) ([f05b974](https://github.com/argos-ci/argos-javascript/commit/f05b974cd2dc924cc8d57f0bf4686938a228fad7))


## [0.6.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.6.0...%40argos-ci%2Fvitest%400.6.1) (2026-09-11)

**Note:** Version bump only for package @argos-ci/vitest





# [0.6.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.5.0...%40argos-ci%2Fvitest%400.6.0) (2026-09-05)

### Features

* **vitest:** support Vitest 5 alongside Vitest 4 ([#373](https://github.com/argos-ci/argos-javascript/issues/373)) ([971234f](https://github.com/argos-ci/argos-javascript/commit/971234f8d7835d5b892a8cba774b88b03be96b2d))


# [0.5.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.4.7...%40argos-ci%2Fvitest%400.5.0) (2026-09-04)

### Bug Fixes

* declare captureIndex on the Vitest browser commands ([d7e8669](https://github.com/argos-ci/argos-javascript/commit/d7e86699532fb15f1d6d6173567902217bdac2ef))

### Features

* record the capture order of screenshots ([47127b0](https://github.com/argos-ci/argos-javascript/commit/47127b059426956de250ebc2cf49aaeccb836542))


## [0.4.7](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.4.6...%40argos-ci%2Fvitest%400.4.7) (2026-08-26)

**Note:** Version bump only for package @argos-ci/vitest





## [0.4.6](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.4.5...%40argos-ci%2Fvitest%400.4.6) (2026-08-13)

**Note:** Version bump only for package @argos-ci/vitest





## [0.4.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.4.4...%40argos-ci%2Fvitest%400.4.5) (2026-08-11)

**Note:** Version bump only for package @argos-ci/vitest





## [0.4.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.4.3...%40argos-ci%2Fvitest%400.4.4) (2026-08-08)

**Note:** Version bump only for package @argos-ci/vitest





## [0.4.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.4.2...%40argos-ci%2Fvitest%400.4.3) (2026-08-08)

### Bug Fixes

* **vitest:** size the Vitest iframe from the settled layout ([ef30244](https://github.com/argos-ci/argos-javascript/commit/ef302441ba8934a00295bfad9711f7f719b6d0cd))


## [0.4.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fvitest%400.4.1...%40argos-ci%2Fvitest%400.4.2) (2026-08-02)

**Note:** Version bump only for package @argos-ci/vitest





## [0.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.4.0...@argos-ci/vitest@0.4.1) (2026-07-31)

**Note:** Version bump only for package @argos-ci/vitest





# [0.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.3.2...@argos-ci/vitest@0.4.0) (2026-07-25)


### Features

* expose a baseName option to set fallback baselines ([ab26668](https://github.com/argos-ci/argos-javascript/commit/ab26668e3a40ba405e7ca9143c5df9398d47fb73))
* **playwright:** warn when recommended Chromium launch options are missing ([a8f6c55](https://github.com/argos-ci/argos-javascript/commit/a8f6c556362962da57eb0e6d21f18ee2bf622a09))





## [0.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.3.1...@argos-ci/vitest@0.3.2) (2026-07-23)


### Bug Fixes

* **vitest:** fail the run instead of exiting 0 when the upload fails ([ce16b7f](https://github.com/argos-ci/argos-javascript/commit/ce16b7f5f785a62365756bd20c77a9e42c20fa02))





## [0.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.3.0...@argos-ci/vitest@0.3.1) (2026-07-12)

**Note:** Version bump only for package @argos-ci/vitest





# [0.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.2.4...@argos-ci/vitest@0.3.0) (2026-07-11)


* feat(vitest)!: default output directory to `snapshots` ([b1d6162](https://github.com/argos-ci/argos-javascript/commit/b1d6162591769096a139ee7bafbc4fbf6dc63930))


### Features

* **vitest:** add automatic naming for screenshots and snapshots ([fe878d6](https://github.com/argos-ci/argos-javascript/commit/fe878d6d4096fae39cdbfc9ad0205e49e78ab348))
* **vitest:** attach test metadata to screenshots and snapshots ([720d3e5](https://github.com/argos-ci/argos-javascript/commit/720d3e5db7e4b80c3f003d4aad9c3300363bd508))
* **vitest:** auto-detect sharding for parallel builds (ARG-458) ([69db44d](https://github.com/argos-ci/argos-javascript/commit/69db44d1deb0b7292d71a9f6a4e4d13b2b34a08e))
* **vitest:** report `vitest` as the screenshot automation library ([05cf218](https://github.com/argos-ci/argos-javascript/commit/05cf2185e6d87212359df398b9cdd5d612d8df2b))
* **vitest:** scope auto names to the test file and cap filename length ([ab6ff2f](https://github.com/argos-ci/argos-javascript/commit/ab6ff2f7aab9e8cfdb2ff31c03864df2da1f01c8))


### BREAKING CHANGES

* `@argos-ci/vitest` now writes to `./snapshots` by default.
Pass `root: "./screenshots"` to the plugin (and `argosSnapshot`'s `root`
option) to keep the previous location.

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
* **vitest:** `argosSnapshot(name, content, options)` is now
`argosSnapshot(content, { name, ...options })`.

Closes ARG-460

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>





## [0.2.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.2.3...@argos-ci/vitest@0.2.4) (2026-07-10)

**Note:** Version bump only for package @argos-ci/vitest





## [0.2.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.2.2...@argos-ci/vitest@0.2.3) (2026-07-09)

**Note:** Version bump only for package @argos-ci/vitest





## [0.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.2.1...@argos-ci/vitest@0.2.2) (2026-07-09)

**Note:** Version bump only for package @argos-ci/vitest





## [0.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/vitest@0.2.0...@argos-ci/vitest@0.2.1) (2026-07-09)

**Note:** Version bump only for package @argos-ci/vitest





# 0.2.0 (2026-07-09)


### Bug Fixes

* **vitest:** upload ARIA snapshots to Argos ([8b4c563](https://github.com/argos-ci/argos-javascript/commit/8b4c5637719574b8f14df1c8fc941e7e77799ed4))


### Features

* **vitest:** add argosSnapshot for value snapshots anywhere ([0a6201f](https://github.com/argos-ci/argos-javascript/commit/0a6201f7e3ad8f26045c50130978a1aacc8fe6c6))
* **vitest:** add standalone @argos-ci/vitest package ([e27f7d2](https://github.com/argos-ci/argos-javascript/commit/e27f7d2823ea8e60f50ae54977434cb5aa93448a))
