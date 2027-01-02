# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [8.3.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.3.3...%40argos-ci%2Fplaywright%408.3.4) (2027-01-02)

**Note:** Version bump only for package @argos-ci/playwright





## [8.3.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.3.2...%40argos-ci%2Fplaywright%408.3.3) (2026-12-31)

**Note:** Version bump only for package @argos-ci/playwright





## [8.3.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.3.1...%40argos-ci%2Fplaywright%408.3.2) (2026-12-24)

### Bug Fixes

* keep browser captures in the configured root ([f8a3e7a](https://github.com/argos-ci/argos-javascript/commit/f8a3e7a3e510c73ac0c3bc2780cb848d2e0cc32c))


## [8.3.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.3.0...%40argos-ci%2Fplaywright%408.3.1) (2026-12-18)

### Bug Fixes

* **playwright:** say ARIA snapshots attached to a screenshot are free ([1097268](https://github.com/argos-ci/argos-javascript/commit/1097268d79352b163acf7cb5be5df6b062e8c485))


# [8.3.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.2.0...%40argos-ci%2Fplaywright%408.3.0) (2026-12-16)

### Features

* **playwright:** start the longest files of a balanced shard first ([2ca1fa9](https://github.com/argos-ci/argos-javascript/commit/2ca1fa9052f8b2e105c04671decd6a423eb0b41e))


# [8.2.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.1.0...%40argos-ci%2Fplaywright%408.2.0) (2026-12-16)

### Bug Fixes

* balance shards only when every shard can ([ca29d75](https://github.com/argos-ci/argos-javascript/commit/ca29d75b0c06527e3df291c51afb46bb29676a64))

### Features

* **playwright:** balance shards with Argos durations ([d8e424a](https://github.com/argos-ci/argos-javascript/commit/d8e424a78b88e4a129709c275792ae608cdddfd6))
* **playwright:** upload a test report from CI ([f17a7e3](https://github.com/argos-ci/argos-javascript/commit/f17a7e3af5cff63559c194b5a93eb2b89efad306))


# [8.1.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.0.4...%40argos-ci%2Fplaywright%408.1.0) (2026-12-15)

### Features

* record the page language in screenshot metadata ([300ae6a](https://github.com/argos-ci/argos-javascript/commit/300ae6a7e5d1c710f9d8ec9431a59576022cbce2))


## [8.0.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.0.3...%40argos-ci%2Fplaywright%408.0.4) (2026-12-14)

**Note:** Version bump only for package @argos-ci/playwright





## [8.0.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.0.2...%40argos-ci%2Fplaywright%408.0.3) (2026-12-06)

**Note:** Version bump only for package @argos-ci/playwright





## [8.0.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.0.1...%40argos-ci%2Fplaywright%408.0.2) (2026-12-02)

**Note:** Version bump only for package @argos-ci/playwright





## [8.0.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%408.0.0...%40argos-ci%2Fplaywright%408.0.1) (2026-12-02)

**Note:** Version bump only for package @argos-ci/playwright





# [8.0.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.10.5...%40argos-ci%2Fplaywright%408.0.0) (2026-12-01)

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


## [7.10.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.10.4...%40argos-ci%2Fplaywright%407.10.5) (2026-12-01)

**Note:** Version bump only for package @argos-ci/playwright





## [7.10.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.10.3...%40argos-ci%2Fplaywright%407.10.4) (2026-11-30)

**Note:** Version bump only for package @argos-ci/playwright





## [7.10.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.10.2...%40argos-ci%2Fplaywright%407.10.3) (2026-11-26)

**Note:** Version bump only for package @argos-ci/playwright





## [7.10.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.10.1...%40argos-ci%2Fplaywright%407.10.2) (2026-11-22)

**Note:** Version bump only for package @argos-ci/playwright





## [7.10.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.10.0...%40argos-ci%2Fplaywright%407.10.1) (2026-11-19)

**Note:** Version bump only for package @argos-ci/playwright





# [7.10.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.9.0...%40argos-ci%2Fplaywright%407.10.0) (2026-11-17)

### Features

* add a `description` option to screenshots ([c4e6c95](https://github.com/argos-ci/argos-javascript/commit/c4e6c955160e6152fca072bb32099828d92a5a7b))


# [7.9.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.8.0...%40argos-ci%2Fplaywright%407.9.0) (2026-11-16)

### Features

* add a `padding` option to element screenshots ([8eba107](https://github.com/argos-ci/argos-javascript/commit/8eba107e310fb8dfec99bb35ee5cff3a220867de))


# [7.8.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.7.2...%40argos-ci%2Fplaywright%407.8.0) (2026-10-21)

### Bug Fixes

* **playwright:** keep the blackout helper when passing `mask` ([4609e4a](https://github.com/argos-ci/argos-javascript/commit/4609e4a9ac219473a6d1214d76f4eeed16d2f22f))

### Features

* accept selectors in the Playwright and Vitest `mask` option ([586e091](https://github.com/argos-ci/argos-javascript/commit/586e091b6541cc3883ae86315fe478597ae6dc5b))
* add `hide` and `remove` screenshot options ([971e056](https://github.com/argos-ci/argos-javascript/commit/971e056c57596d4927d8be5e6b3d2e5367af6cf8))
* **playwright:** support Electron apps ([78dfbce](https://github.com/argos-ci/argos-javascript/commit/78dfbceb776d87451bce51748d6ea4528fedee96))


## [7.7.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.7.1...%40argos-ci%2Fplaywright%407.7.2) (2026-10-16)

### Bug Fixes

* **playwright:** stop warning about Chromium args on Firefox and WebKit device presets ([24650e3](https://github.com/argos-ci/argos-javascript/commit/24650e3c08c6685ce593f346744b2e63cd08bbe9))


## [7.7.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.7.0...%40argos-ci%2Fplaywright%407.7.1) (2026-10-04)

### Bug Fixes

* **vitest:** harden the detection of Storybook stories ([38c9bd4](https://github.com/argos-ci/argos-javascript/commit/38c9bd4b048282dd63c5e230f4af7d99257e7611))


# [7.7.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.6.0...%40argos-ci%2Fplaywright%407.7.0) (2026-09-30)

### Features

* **browser:** add pauseSvgAnimations stabilization plugin ([#385](https://github.com/argos-ci/argos-javascript/issues/385)) ([89f2103](https://github.com/argos-ci/argos-javascript/commit/89f210316fd6e0e6e72c66dc171f1f47d3bd1d7b))


# [7.6.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.5.1...%40argos-ci%2Fplaywright%407.6.0) (2026-09-13)

### Features

* **storybook:** support Storybook 11 ([#381](https://github.com/argos-ci/argos-javascript/issues/381)) ([f05b974](https://github.com/argos-ci/argos-javascript/commit/f05b974cd2dc924cc8d57f0bf4686938a228fad7))


## [7.5.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.5.0...%40argos-ci%2Fplaywright%407.5.1) (2026-09-11)

**Note:** Version bump only for package @argos-ci/playwright





# [7.5.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.4.7...%40argos-ci%2Fplaywright%407.5.0) (2026-09-04)

### Features

* record the capture order of screenshots ([47127b0](https://github.com/argos-ci/argos-javascript/commit/47127b059426956de250ebc2cf49aaeccb836542))


## [7.4.7](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.4.6...%40argos-ci%2Fplaywright%407.4.7) (2026-08-26)

**Note:** Version bump only for package @argos-ci/playwright





## [7.4.6](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.4.5...%40argos-ci%2Fplaywright%407.4.6) (2026-08-13)

**Note:** Version bump only for package @argos-ci/playwright





## [7.4.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.4.4...%40argos-ci%2Fplaywright%407.4.5) (2026-08-11)

**Note:** Version bump only for package @argos-ci/playwright





## [7.4.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.4.3...%40argos-ci%2Fplaywright%407.4.4) (2026-08-08)

**Note:** Version bump only for package @argos-ci/playwright





## [7.4.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.4.2...%40argos-ci%2Fplaywright%407.4.3) (2026-08-08)

**Note:** Version bump only for package @argos-ci/playwright





## [7.4.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fplaywright%407.4.1...%40argos-ci%2Fplaywright%407.4.2) (2026-08-02)

**Note:** Version bump only for package @argos-ci/playwright





## [7.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.4.0...@argos-ci/playwright@7.4.1) (2026-07-31)

**Note:** Version bump only for package @argos-ci/playwright





# [7.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.3.7...@argos-ci/playwright@7.4.0) (2026-07-25)


### Features

* expose a baseName option to set fallback baselines ([ab26668](https://github.com/argos-ci/argos-javascript/commit/ab26668e3a40ba405e7ca9143c5df9398d47fb73))
* **playwright:** warn when recommended Chromium launch options are missing ([a8f6c55](https://github.com/argos-ci/argos-javascript/commit/a8f6c556362962da57eb0e6d21f18ee2bf622a09))





## [7.3.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.3.6...@argos-ci/playwright@7.3.7) (2026-07-23)

**Note:** Version bump only for package @argos-ci/playwright





## [7.3.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.3.5...@argos-ci/playwright@7.3.6) (2026-07-12)

**Note:** Version bump only for package @argos-ci/playwright





## [7.3.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.3.4...@argos-ci/playwright@7.3.5) (2026-07-10)

**Note:** Version bump only for package @argos-ci/playwright





## [7.3.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.3.3...@argos-ci/playwright@7.3.4) (2026-07-09)

**Note:** Version bump only for package @argos-ci/playwright





## [7.3.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.3.2...@argos-ci/playwright@7.3.3) (2026-07-09)

**Note:** Version bump only for package @argos-ci/playwright





## [7.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.3.1...@argos-ci/playwright@7.3.2) (2026-07-09)

**Note:** Version bump only for package @argos-ci/playwright





## [7.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.3.0...@argos-ci/playwright@7.3.1) (2026-07-09)

**Note:** Version bump only for package @argos-ci/playwright





# [7.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.2.0...@argos-ci/playwright@7.3.0) (2026-07-04)


### Features

* **browser:** detect GIFs flagged with data-image-type="gif" ([6bfd0f7](https://github.com/argos-ci/argos-javascript/commit/6bfd0f731a561b512484b5247d49ade9739c0aaf))
* **browser:** enable waitForBackgroundImages by default via opt-in attribute ([997348e](https://github.com/argos-ci/argos-javascript/commit/997348e60bf007596c1199be45e7d5a1569b03f4))





# [7.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.1.3...@argos-ci/playwright@7.2.0) (2026-07-03)


### Features

* **browser:** add pauseGifs stabilization plugin ([2a4b8aa](https://github.com/argos-ci/argos-javascript/commit/2a4b8aa560b1ca5e5e6653f48b5db0b6746e24ab))





## [7.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.1.2...@argos-ci/playwright@7.1.3) (2026-07-01)


### Bug Fixes

* **playwright:** avoid absolute screenshot path when project name is empty ([7fd6d54](https://github.com/argos-ci/argos-javascript/commit/7fd6d54054f5634dd52d3d8739a0e10089dd0f5a))
* **playwright:** detect the Argos reporter from its resolved path ([7f8fce0](https://github.com/argos-ci/argos-javascript/commit/7f8fce00ff7c23118acc2269339baca0b5d72c1b))





## [7.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.1.1...@argos-ci/playwright@7.1.2) (2026-06-29)

**Note:** Version bump only for package @argos-ci/playwright





## [7.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.1.0...@argos-ci/playwright@7.1.1) (2026-06-26)

**Note:** Version bump only for package @argos-ci/playwright





# [7.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.9...@argos-ci/playwright@7.1.0) (2026-06-26)


### Features

* add waitForBackgroundImages stabilization plugin ([8d05229](https://github.com/argos-ci/argos-javascript/commit/8d0522959ec70eeffd0cc1ffe0f321cd5f1181eb)), closes [#1943](https://github.com/argos-ci/argos-javascript/issues/1943)





## [7.0.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.8...@argos-ci/playwright@7.0.9) (2026-06-23)

**Note:** Version bump only for package @argos-ci/playwright





## [7.0.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.7...@argos-ci/playwright@7.0.8) (2026-06-21)

**Note:** Version bump only for package @argos-ci/playwright





## [7.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.6...@argos-ci/playwright@7.0.7) (2026-06-20)

**Note:** Version bump only for package @argos-ci/playwright





## [7.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.5...@argos-ci/playwright@7.0.6) (2026-06-10)

**Note:** Version bump only for package @argos-ci/playwright





## [7.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.4...@argos-ci/playwright@7.0.5) (2026-05-28)

**Note:** Version bump only for package @argos-ci/playwright





## [7.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.3...@argos-ci/playwright@7.0.4) (2026-05-26)

**Note:** Version bump only for package @argos-ci/playwright





## [7.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.2...@argos-ci/playwright@7.0.3) (2026-05-23)

**Note:** Version bump only for package @argos-ci/playwright





## [7.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.1...@argos-ci/playwright@7.0.2) (2026-05-21)

**Note:** Version bump only for package @argos-ci/playwright





## [7.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@7.0.0...@argos-ci/playwright@7.0.1) (2026-05-20)

**Note:** Version bump only for package @argos-ci/playwright





# [7.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.6.4...@argos-ci/playwright@7.0.0) (2026-05-11)


### Features

* require Node.js v22+ ([460a431](https://github.com/argos-ci/argos-javascript/commit/460a431ffb003a743bfab8af6e8451da45483bfd))
* support GitHub Actions OIDC authentication ([#296](https://github.com/argos-ci/argos-javascript/issues/296)) ([a8956ce](https://github.com/argos-ci/argos-javascript/commit/a8956ce7a9ff37f3ccbc3440b811083ada675daf))


### BREAKING CHANGES

* Node.js 22+ required





## [6.6.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.6.3...@argos-ci/playwright@6.6.4) (2026-05-03)

**Note:** Version bump only for package @argos-ci/playwright





## [6.6.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.6.2...@argos-ci/playwright@6.6.3) (2026-05-02)

**Note:** Version bump only for package @argos-ci/playwright





## [6.6.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.6.1...@argos-ci/playwright@6.6.2) (2026-04-17)

**Note:** Version bump only for package @argos-ci/playwright





## [6.6.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.6.0...@argos-ci/playwright@6.6.1) (2026-03-29)

**Note:** Version bump only for package @argos-ci/playwright





# [6.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.5.0...@argos-ci/playwright@6.6.0) (2026-03-27)


### Features

* **storybook:** extract story metadata ([1939699](https://github.com/argos-ci/argos-javascript/commit/1939699dbc470305297a1f9b21975de9e5b8b051))





# [6.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.4.2...@argos-ci/playwright@6.5.0) (2026-03-18)


### Features

* add tags support ([63d21fa](https://github.com/argos-ci/argos-javascript/commit/63d21fa8728cc5131ec1302bd17db939b15e34f5))





## [6.4.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.4.1...@argos-ci/playwright@6.4.2) (2026-02-20)

**Note:** Version bump only for package @argos-ci/playwright





## [6.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.4.0...@argos-ci/playwright@6.4.1) (2026-01-31)

**Note:** Version bump only for package @argos-ci/playwright





# [6.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.10...@argos-ci/playwright@6.4.0) (2026-01-24)


### Features

* **playwright:** allow to ignore upload failures ([479d30f](https://github.com/argos-ci/argos-javascript/commit/479d30fa2c3b763ed25020a833c43eb2c9417653))





## [6.3.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.9...@argos-ci/playwright@6.3.10) (2026-01-15)

**Note:** Version bump only for package @argos-ci/playwright





## [6.3.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.8...@argos-ci/playwright@6.3.9) (2026-01-13)

**Note:** Version bump only for package @argos-ci/playwright





## [6.3.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.7...@argos-ci/playwright@6.3.8) (2025-12-15)

**Note:** Version bump only for package @argos-ci/playwright





## [6.3.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.6...@argos-ci/playwright@6.3.7) (2025-12-14)

**Note:** Version bump only for package @argos-ci/playwright





## [6.3.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.5...@argos-ci/playwright@6.3.6) (2025-12-14)

**Note:** Version bump only for package @argos-ci/playwright





## [6.3.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.4...@argos-ci/playwright@6.3.5) (2025-12-13)

**Note:** Version bump only for package @argos-ci/playwright





## [6.3.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.3...@argos-ci/playwright@6.3.4) (2025-11-29)


### Bug Fixes

* **playwright:** fix package size ([5ffe466](https://github.com/argos-ci/argos-javascript/commit/5ffe466bd435db5231c59261bde1508ba682e5a7))





## [6.3.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.2...@argos-ci/playwright@6.3.3) (2025-11-19)

**Note:** Version bump only for package @argos-ci/playwright





## [6.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.1...@argos-ci/playwright@6.3.2) (2025-11-19)


### Bug Fixes

* **playwright:** fix missing exports from `@argos-ci/playwright` in CJS ([a62b95a](https://github.com/argos-ci/argos-javascript/commit/a62b95a0b34b5dee9f2a8e5654053d2aaff7ed06)), closes [#250](https://github.com/argos-ci/argos-javascript/issues/250)





## [6.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.3.0...@argos-ci/playwright@6.3.1) (2025-11-03)


### Bug Fixes

* **playwright:** fix error in `argosScreenshot` ([ee2e163](https://github.com/argos-ci/argos-javascript/commit/ee2e163560061d92e385a30bbe7db2c669cd4e74))





# [6.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.2.0...@argos-ci/playwright@6.3.0) (2025-11-03)


### Features

* **playwright:** support aria snapshots ([06fe7df](https://github.com/argos-ci/argos-javascript/commit/06fe7df8f2080146c1c3c01085fe7712555e3cd5))





# [6.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.10...@argos-ci/playwright@6.2.0) (2025-10-30)


### Bug Fixes

* **playwright:** fix automatic screenshot names too long ([ec5831d](https://github.com/argos-ci/argos-javascript/commit/ec5831dfc9987c2736ddd22ece603eae8b17d75c)), closes [#245](https://github.com/argos-ci/argos-javascript/issues/245)


### Features

* **storybook:** support Storybook v10 and Vitest 4 ([f988c7e](https://github.com/argos-ci/argos-javascript/commit/f988c7e4ecafb96a4a00be9389e1add505860df8)), closes [#239](https://github.com/argos-ci/argos-javascript/issues/239)





## [6.1.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.9...@argos-ci/playwright@6.1.10) (2025-10-24)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.8...@argos-ci/playwright@6.1.9) (2025-10-24)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.7...@argos-ci/playwright@6.1.8) (2025-10-05)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.6...@argos-ci/playwright@6.1.7) (2025-09-27)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.5...@argos-ci/playwright@6.1.6) (2025-09-17)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.4...@argos-ci/playwright@6.1.5) (2025-09-11)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.3...@argos-ci/playwright@6.1.4) (2025-09-09)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.2...@argos-ci/playwright@6.1.3) (2025-08-27)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.1...@argos-ci/playwright@6.1.2) (2025-08-26)

**Note:** Version bump only for package @argos-ci/playwright





## [6.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.1.0...@argos-ci/playwright@6.1.1) (2025-08-22)

**Note:** Version bump only for package @argos-ci/playwright





# [6.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.0.4...@argos-ci/playwright@6.1.0) (2025-08-16)


### Features

* **playwright:** support test annotations ([e454086](https://github.com/argos-ci/argos-javascript/commit/e454086fbe408f7087cc0c7e07bbdb8f65429be5))





## [6.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.0.3...@argos-ci/playwright@6.0.4) (2025-08-13)

**Note:** Version bump only for package @argos-ci/playwright





## [6.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.0.2...@argos-ci/playwright@6.0.3) (2025-08-11)

**Note:** Version bump only for package @argos-ci/playwright





## [6.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.0.1...@argos-ci/playwright@6.0.2) (2025-08-07)


### Bug Fixes

* allow other playwright reporters report to console ([dc60bb9](https://github.com/argos-ci/argos-javascript/commit/dc60bb933b8f54abf4c552a5457c1c7b5b9ff8c8))





## [6.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@6.0.0...@argos-ci/playwright@6.0.1) (2025-08-05)


### Bug Fixes

* **playwright:** allow to override parallel config ([3678a85](https://github.com/argos-ci/argos-javascript/commit/3678a85f6f1eba72bb89ac0a36502f1534194659)), closes [#213](https://github.com/argos-ci/argos-javascript/issues/213)





# [6.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.11...@argos-ci/playwright@6.0.0) (2025-08-02)


### Features

* require Node.js > 20 ([c894a82](https://github.com/argos-ci/argos-javascript/commit/c894a82c1b51acfced9892b32b31ebbf699282ca))


### BREAKING CHANGES

* Node.js v20 or higher is now required





## [5.0.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.10...@argos-ci/playwright@5.0.11) (2025-08-02)

**Note:** Version bump only for package @argos-ci/playwright





## [5.0.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.9...@argos-ci/playwright@5.0.10) (2025-08-01)

**Note:** Version bump only for package @argos-ci/playwright





## [5.0.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.8...@argos-ci/playwright@5.0.9) (2025-07-30)


### Bug Fixes

* disable loadImageSrcset if not using the viewport option ([0ea7677](https://github.com/argos-ci/argos-javascript/commit/0ea7677419fc3239b355e396e1984746017bef44))





## [5.0.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.7...@argos-ci/playwright@5.0.8) (2025-07-23)

**Note:** Version bump only for package @argos-ci/playwright





## [5.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.6...@argos-ci/playwright@5.0.7) (2025-07-22)

**Note:** Version bump only for package @argos-ci/playwright





## [5.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.5...@argos-ci/playwright@5.0.6) (2025-07-14)

**Note:** Version bump only for package @argos-ci/playwright





## [5.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.4...@argos-ci/playwright@5.0.5) (2025-07-05)

**Note:** Version bump only for package @argos-ci/playwright





## [5.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.3...@argos-ci/playwright@5.0.4) (2025-05-15)

**Note:** Version bump only for package @argos-ci/playwright





## [5.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.2...@argos-ci/playwright@5.0.3) (2025-04-12)


### Bug Fixes

* **playwright:** properly return stabilization failure reasons ([f76da0c](https://github.com/argos-ci/argos-javascript/commit/f76da0ce38ef31fd0b42fcb8af107f35adc5fa4f))





## [5.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.1...@argos-ci/playwright@5.0.2) (2025-04-01)

**Note:** Version bump only for package @argos-ci/playwright





## [5.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@5.0.0...@argos-ci/playwright@5.0.1) (2025-03-26)

**Note:** Version bump only for package @argos-ci/playwright





# [5.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@4.3.0...@argos-ci/playwright@5.0.0) (2025-03-25)


### Features

* allow to disable every stabilization plugin ([60245ab](https://github.com/argos-ci/argos-javascript/commit/60245ab90a22ce2abd309761de6ac14fa5293e2d))


### BREAKING CHANGES

* `options.stabilize` has changed and now accepts any stabilization plugin





# [4.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@4.2.3...@argos-ci/playwright@4.3.0) (2025-03-22)


### Features

* split stabilization into plugins ([982e4e0](https://github.com/argos-ci/argos-javascript/commit/982e4e081fa30b83ff80d5d58c1644f4d10bbb8f))





## [4.2.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@4.2.2...@argos-ci/playwright@4.2.3) (2025-03-20)

**Note:** Version bump only for package @argos-ci/playwright





## [4.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@4.2.1...@argos-ci/playwright@4.2.2) (2025-03-20)


### Bug Fixes

* fix image size restoration ([28d1834](https://github.com/argos-ci/argos-javascript/commit/28d1834a08d9a88c0e1f7b01c61035bbfc190d3e))





## [4.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@4.2.0...@argos-ci/playwright@4.2.1) (2025-03-20)

**Note:** Version bump only for package @argos-ci/playwright





# [4.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@4.1.0...@argos-ci/playwright@4.2.0) (2025-03-20)


### Features

* stabilize image sizes ([1c2ed33](https://github.com/argos-ci/argos-javascript/commit/1c2ed33563f04b142d1895199240d7ad046f9dea))





# [4.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@4.0.0...@argos-ci/playwright@4.1.0) (2025-01-18)


### Features

* **playwright:** improve `beforeScreenshot` by allowing to run stabilization in it ([7ae1fa3](https://github.com/argos-ci/argos-javascript/commit/7ae1fa3c3c3a9e16c39ef9a4c0c43b156a71b0f8))
* support preview URL ([cb541de](https://github.com/argos-ci/argos-javascript/commit/cb541de9b1d75fcb797066578cc3cfe6e8d1d886))





# [4.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.10.0...@argos-ci/playwright@4.0.0) (2025-01-18)

**Note:** Version bump only for package @argos-ci/playwright





# [3.10.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.9.4...@argos-ci/playwright@3.10.0) (2025-01-14)


### Features

* **playwright:** add `beforeScreenshot` and `afterScreenshot` hooks ([772ebcc](https://github.com/argos-ci/argos-javascript/commit/772ebcc4dbcfb41561c6c181dcd3cc93a0ceb15a))





## [3.9.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.9.3...@argos-ci/playwright@3.9.4) (2024-12-03)

**Note:** Version bump only for package @argos-ci/playwright





## [3.9.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.9.2...@argos-ci/playwright@3.9.3) (2024-12-03)

**Note:** Version bump only for package @argos-ci/playwright





## [3.9.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.9.1...@argos-ci/playwright@3.9.2) (2024-11-20)

**Note:** Version bump only for package @argos-ci/playwright





## [3.9.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.9.0...@argos-ci/playwright@3.9.1) (2024-10-29)


### Bug Fixes

* **playwright:** make getCSPScriptHash synchronous ([86f3ee3](https://github.com/argos-ci/argos-javascript/commit/86f3ee3de937b6a1b58c078e9eba12da4f935028))





# [3.9.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.8.1...@argos-ci/playwright@3.9.0) (2024-10-27)


### Features

* allow to customization stabilization options ([073c081](https://github.com/argos-ci/argos-javascript/commit/073c081228c6ef8f4bfed84a1caee6b44e6ae642))





## [3.8.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.8.0...@argos-ci/playwright@3.8.1) (2024-10-25)


### Bug Fixes

* **storybook:** fix metadata ([dd992aa](https://github.com/argos-ci/argos-javascript/commit/dd992aac34192b5f8326714caa96323995421710))





# [3.8.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.7.2...@argos-ci/playwright@3.8.0) (2024-10-25)


### Features

* **storybook:** add Storybook SDK ([c42b95c](https://github.com/argos-ci/argos-javascript/commit/c42b95c4a2f20434fe1a0f4cd9f9ff0e227234cf))





## [3.7.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.7.1...@argos-ci/playwright@3.7.2) (2024-10-21)

**Note:** Version bump only for package @argos-ci/playwright





## [3.7.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.7.0...@argos-ci/playwright@3.7.1) (2024-10-14)

**Note:** Version bump only for package @argos-ci/playwright





# [3.7.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.6.3...@argos-ci/playwright@3.7.0) (2024-10-11)


### Features

* **playwright:** allow to customize screenshots root folder ([#153](https://github.com/argos-ci/argos-javascript/issues/153)) ([27dba65](https://github.com/argos-ci/argos-javascript/commit/27dba6548cb1ebb3302212c7312b68cc6c181a75))





## [3.6.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.6.2...@argos-ci/playwright@3.6.3) (2024-10-08)

**Note:** Version bump only for package @argos-ci/playwright





## [3.6.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.6.1...@argos-ci/playwright@3.6.2) (2024-09-25)


### Bug Fixes

* wait for viewport resize (puppeteer, playwright) ([#151](https://github.com/argos-ci/argos-javascript/issues/151)) ([a07f529](https://github.com/argos-ci/argos-javascript/commit/a07f5295203a85620110c7a432f872c000442383))





## [3.6.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.6.0...@argos-ci/playwright@3.6.1) (2024-09-08)

**Note:** Version bump only for package @argos-ci/playwright





# [3.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.5.3...@argos-ci/playwright@3.6.0) (2024-09-02)


### Features

* collect test report infos in cypress and playwright ([bc275a2](https://github.com/argos-ci/argos-javascript/commit/bc275a2ad1230bfd9a1aba9d85f86b780333f4a9))





## [3.5.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.5.2...@argos-ci/playwright@3.5.3) (2024-09-01)

**Note:** Version bump only for package @argos-ci/playwright





## [3.5.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.5.1...@argos-ci/playwright@3.5.2) (2024-08-31)

**Note:** Version bump only for package @argos-ci/playwright





## [3.5.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.5.0...@argos-ci/playwright@3.5.1) (2024-08-29)

**Note:** Version bump only for package @argos-ci/playwright





# [3.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.4.2...@argos-ci/playwright@3.5.0) (2024-08-24)


### Features

* expose `getCSPScriptHash` in `@argos-ci/playwright` ([ec8e439](https://github.com/argos-ci/argos-javascript/commit/ec8e439d788cafcfacdfcfb0b69686b8439cd13f))





## [3.4.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.4.1...@argos-ci/playwright@3.4.2) (2024-08-24)

**Note:** Version bump only for package @argos-ci/playwright





## [3.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.4.0...@argos-ci/playwright@3.4.1) (2024-07-31)


### Bug Fixes

* **playwright:** fix types to accept a locator ([d434f05](https://github.com/argos-ci/argos-javascript/commit/d434f05414fec00e1cc35ca8d008ad5643a431d0))





# [3.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.3.0...@argos-ci/playwright@3.4.0) (2024-07-08)


### Features

* allow to specify a threshold to control diff sensitivity ([820bb30](https://github.com/argos-ci/argos-javascript/commit/820bb3090c72607588d2f5c0829aa50f9a947de3))
* support Playwright --repeat-each option ([3a7087f](https://github.com/argos-ci/argos-javascript/commit/3a7087f5ff208e5d8a7e503005352cc0f5210ee7))





# [3.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.2.0...@argos-ci/playwright@3.3.0) (2024-06-23)


### Features

* **playwright:** dynamic build names ([6166051](https://github.com/argos-ci/argos-javascript/commit/6166051d9348bb19513a6ef4afa5e9e4c69236e1))





# [3.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.1.0...@argos-ci/playwright@3.2.0) (2024-06-16)


### Features

* compatibility to granular GitHub Actions jobs retries ([ac954dc](https://github.com/argos-ci/argos-javascript/commit/ac954dc896b538efe4a73db70a5320de9fed0a4a))





# [3.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.0.4...@argos-ci/playwright@3.1.0) (2024-06-13)


### Features

* enable traces for non-failure screenshots ([fcad44c](https://github.com/argos-ci/argos-javascript/commit/fcad44cee3cfb39f865d352b63e1e2f8cdcb6939))





## [3.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.0.3...@argos-ci/playwright@3.0.4) (2024-06-04)

**Note:** Version bump only for package @argos-ci/playwright





## [3.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.0.2...@argos-ci/playwright@3.0.3) (2024-05-25)

**Note:** Version bump only for package @argos-ci/playwright





## [3.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.0.1...@argos-ci/playwright@3.0.2) (2024-05-04)

**Note:** Version bump only for package @argos-ci/playwright





## [3.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@3.0.0...@argos-ci/playwright@3.0.1) (2024-04-15)

**Note:** Version bump only for package @argos-ci/playwright





# [3.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@2.0.0...@argos-ci/playwright@3.0.0) (2024-04-05)


### Features

* upgrade dependencies ([dd66e29](https://github.com/argos-ci/argos-javascript/commit/dd66e29986fab384557e9be74ee5c8e8aad72d82))


### BREAKING CHANGES

* Node.js v18 or higher is required.





# [2.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.9.3...@argos-ci/playwright@2.0.0) (2024-03-15)


### Bug Fixes

* **playwright:** fix upload dir creation ([507a833](https://github.com/argos-ci/argos-javascript/commit/507a833f5896421f24fa83a6b1338ca565b06da8))
* **playwright:** prepend the project name in the screenshot name ([533802c](https://github.com/argos-ci/argos-javascript/commit/533802c483a477635aa0b7332cda1a137cc49563))


### BREAKING CHANGES

* **playwright:** All screenshots taken with `argosScreenshot` from `@argos-ci/playwright` will
get a new name that prepends the Playwright project.

It allows to support multiple Playwright projects.





## [1.9.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.9.2...@argos-ci/playwright@1.9.3) (2024-02-22)

**Note:** Version bump only for package @argos-ci/playwright





## [1.9.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.9.1...@argos-ci/playwright@1.9.2) (2024-02-15)

**Note:** Version bump only for package @argos-ci/playwright





## [1.9.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.9.0...@argos-ci/playwright@1.9.1) (2024-02-03)

**Note:** Version bump only for package @argos-ci/playwright





# [1.9.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.8.0...@argos-ci/playwright@1.9.0) (2024-02-02)


### Features

* **playwright:** add `disableHover` option by default ([ed941ea](https://github.com/argos-ci/argos-javascript/commit/ed941eadc54773352a874da9ff14cecf9864994c))





# [1.8.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.7.1...@argos-ci/playwright@1.8.0) (2024-01-30)


### Features

* support no node_modules folder ([#109](https://github.com/argos-ci/argos-javascript/issues/109)) ([66aa120](https://github.com/argos-ci/argos-javascript/commit/66aa120b94a8990b3ce549d101ad733ac9bfd929))





## [1.7.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.7.0...@argos-ci/playwright@1.7.1) (2024-01-25)

**Note:** Version bump only for package @argos-ci/playwright





# [1.7.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.6.3...@argos-ci/playwright@1.7.0) (2024-01-24)


### Features

* **ci:** support running on "deployment_status" event ([#105](https://github.com/argos-ci/argos-javascript/issues/105)) ([893636f](https://github.com/argos-ci/argos-javascript/commit/893636f8ea9626a06344dc4cd02771a41527142c))





## [1.6.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.6.2...@argos-ci/playwright@1.6.3) (2024-01-10)


### Bug Fixes

* **playwright:** fix copyFile error ([#104](https://github.com/argos-ci/argos-javascript/issues/104)) ([047b76f](https://github.com/argos-ci/argos-javascript/commit/047b76f137b65476f2c60327ef209d095956c8cd))





## [1.6.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.6.1...@argos-ci/playwright@1.6.2) (2024-01-10)


### Bug Fixes

* **playwright:** fix upload by reporter ([#102](https://github.com/argos-ci/argos-javascript/issues/102)) ([5e3980f](https://github.com/argos-ci/argos-javascript/commit/5e3980fd555f26ee331528849f2d0181471e150e))





## [1.6.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.6.0...@argos-ci/playwright@1.6.1) (2024-01-08)

**Note:** Version bump only for package @argos-ci/playwright





# [1.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.5.1...@argos-ci/playwright@1.6.0) (2023-12-27)


### Features

* **cypress:** simplify setup ([de75af6](https://github.com/argos-ci/argos-javascript/commit/de75af62ba57a7cb9512435dd4c494fbfa42c927))





## [1.5.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.5.0...@argos-ci/playwright@1.5.1) (2023-12-26)


### Bug Fixes

* **playwright:** upload report by default ([d6d8f94](https://github.com/argos-ci/argos-javascript/commit/d6d8f947c7e4222399a3fb1ead6eb78bda28fdeb))





# [1.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.4.2...@argos-ci/playwright@1.5.0) (2023-12-26)


### Features

* simplify playwright setup ([1dc45b9](https://github.com/argos-ci/argos-javascript/commit/1dc45b91a231a8bd12a56a36367f2f5bc5cebaa6))





## [1.4.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.4.1...@argos-ci/playwright@1.4.2) (2023-12-21)


### Bug Fixes

* **stabilization:** wait for aria-busy on svg elements ([96e69da](https://github.com/argos-ci/argos-javascript/commit/96e69da4e0f3f6fedaf451cc67cf08c1d709ebc1))





## [1.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.4.0...@argos-ci/playwright@1.4.1) (2023-12-15)

**Note:** Version bump only for package @argos-ci/playwright





# [1.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.3.2...@argos-ci/playwright@1.4.0) (2023-12-13)


### Features

* add "__argos__" class on root tag ([3949b94](https://github.com/argos-ci/argos-javascript/commit/3949b94fc7744326db3f968893ac8b2d11d442ba))
* add argosCSS option to inject custom CSS ([9ab7efd](https://github.com/argos-ci/argos-javascript/commit/9ab7efd9b7573657a92d73010e2d5bbddfced353))
* reset argos changes after screenshot ([23c4a3d](https://github.com/argos-ci/argos-javascript/commit/23c4a3d60c8d3b1d8357847d5589d3765be241a9))


### Performance Improvements

* avoid multiple script injection ([12e0748](https://github.com/argos-ci/argos-javascript/commit/12e074816fe14e24e0ecdfd673b2908e060713ca))





## [1.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.3.1...@argos-ci/playwright@1.3.2) (2023-11-27)

**Note:** Version bump only for package @argos-ci/playwright





## [1.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.3.0...@argos-ci/playwright@1.3.1) (2023-11-24)

**Note:** Version bump only for package @argos-ci/playwright





# [1.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.2.2...@argos-ci/playwright@1.3.0) (2023-11-17)


### Features

* stabilize sticky & fixed elements in full page ([5f01dd9](https://github.com/argos-ci/argos-javascript/commit/5f01dd962a3a7a010eb2df8340d37e9d720c250b))





## [1.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.2.1...@argos-ci/playwright@1.2.2) (2023-11-09)

**Note:** Version bump only for package @argos-ci/playwright





## [1.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.2.0...@argos-ci/playwright@1.2.1) (2023-11-08)


### Bug Fixes

* **playwright:** fix screenshot metadata in reporter ([f8a6552](https://github.com/argos-ci/argos-javascript/commit/f8a65523ff8d5c11c9b892c4fdb8a41bdf56154c))





# [1.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.1.0...@argos-ci/playwright@1.2.0) (2023-11-07)


### Features

* **playwright:** support playwright trace ([d194e04](https://github.com/argos-ci/argos-javascript/commit/d194e0449cff224b4b9f984ca9ac0bdb8c130394))





# [1.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.0.1...@argos-ci/playwright@1.1.0) (2023-11-03)


### Features

* **playwright:** sharding support ([a495905](https://github.com/argos-ci/argos-javascript/commit/a49590517e9668ae007dca486302f79bca37ed28))





## [1.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/playwright@1.0.0...@argos-ci/playwright@1.0.1) (2023-10-24)


### Bug Fixes

* **playwright:** upload nested screenshots ([6c9dbeb](https://github.com/argos-ci/argos-javascript/commit/6c9dbebbeecc80825a9eb828ef6c10d26d6c5618))





# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [0.0.7](https://github.com/argos-ci/argos-playwright/compare/v0.0.6...v0.0.7) (2023-09-21)


### Features

* disable spellcheck in argosScreenshot ([#12](https://github.com/argos-ci/argos-playwright/issues/12)) ([c09e518](https://github.com/argos-ci/argos-playwright/commit/c09e518050e09841d9b74bafb778eff80fde3668))

### [0.0.6](https://github.com/argos-ci/argos-playwright/compare/v0.0.5...v0.0.6) (2023-07-12)

### [0.0.5](https://github.com/argos-ci/argos-playwright/compare/v0.0.4...v0.0.5) (2023-07-12)


### Features

* update old doc link ([de9c2db](https://github.com/argos-ci/argos-playwright/commit/de9c2dbde59ff3382281145d48198c0ea7da4871))


### Bug Fixes

* wait aria-busy before images & fonts ([#9](https://github.com/argos-ci/argos-playwright/issues/9)) ([dd1a2dd](https://github.com/argos-ci/argos-playwright/commit/dd1a2ddec4d8137187c3ac7a529c235c2e0b0a49))

### [0.0.4](https://github.com/argos-ci/argos-playwright/compare/v0.0.3...v0.0.4) (2023-03-03)


### Bug Fixes

* waiting for lazy-loaded images always timeouts ([e3a9bf3](https://github.com/argos-ci/argos-playwright/commit/e3a9bf363609ab0715a2bbd9ab7927de3f513f55))

### [0.0.3](https://github.com/argos-ci/argos-playwright/compare/v0.0.2...v0.0.3) (2023-03-03)


### Bug Fixes

* **types:** add types field in package.json ([32af6e4](https://github.com/argos-ci/argos-playwright/commit/32af6e44d5272d70f539e42b793872f1629aa85b))

### 0.0.2 (2023-02-18)


### Features

* first version ([65aa75b](https://github.com/argos-ci/argos-playwright/commit/65aa75b463a89d14b6208f88193f1a2b5843a90f))
* rewrite in TS ([23dde98](https://github.com/argos-ci/argos-playwright/commit/23dde98ff5fe79a74316241d2200783acccbea95)), closes [#2](https://github.com/argos-ci/argos-playwright/issues/2)


### Bug Fixes

* fix image loading ([bf0352b](https://github.com/argos-ci/argos-playwright/commit/bf0352b0415289b9236a01c8cf4f2e6f2b379f22)), closes [#1](https://github.com/argos-ci/argos-playwright/issues/1)

### 0.0.1 (2023-01-17)

### Features

- first version ([65aa75b](https://github.com/argos-ci/argos-playwright/commit/65aa75b463a89d14b6208f88193f1a2b5843a90f))
