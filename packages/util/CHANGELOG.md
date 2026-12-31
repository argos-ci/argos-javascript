# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [5.2.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%405.1.1...%40argos-ci%2Futil%405.2.0) (2026-12-31)

### Features

* **util:** share what diff settings compare with ([4e9411e](https://github.com/argos-ci/argos-javascript/commit/4e9411e811ab832d3d89b1c47668a0d4cb778fdc))


## [5.1.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%405.1.0...%40argos-ci%2Futil%405.1.1) (2026-12-24)

### Bug Fixes

* keep browser captures in the configured root ([f8a3e7a](https://github.com/argos-ci/argos-javascript/commit/f8a3e7a3e510c73ac0c3bc2780cb848d2e0cc32c))


# [5.1.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%405.0.0...%40argos-ci%2Futil%405.1.0) (2026-12-15)

### Features

* record the page language in screenshot metadata ([300ae6a](https://github.com/argos-ci/argos-javascript/commit/300ae6a7e5d1c710f9d8ec9431a59576022cbce2))


# [5.0.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%404.4.0...%40argos-ci%2Futil%405.0.0) (2026-12-01)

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


# [4.4.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%404.3.0...%40argos-ci%2Futil%404.4.0) (2026-11-17)

### Features

* add a `description` option to screenshots ([c4e6c95](https://github.com/argos-ci/argos-javascript/commit/c4e6c955160e6152fca072bb32099828d92a5a7b))


# [4.3.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%404.2.3...%40argos-ci%2Futil%404.3.0) (2026-11-16)

### Features

* add a `padding` option to element screenshots ([8eba107](https://github.com/argos-ci/argos-javascript/commit/8eba107e310fb8dfec99bb35ee5cff3a220867de))


## [4.2.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%404.2.2...%40argos-ci%2Futil%404.2.3) (2026-10-16)

**Note:** Version bump only for package @argos-ci/util





## [4.2.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%404.2.1...%40argos-ci%2Futil%404.2.2) (2026-10-04)

### Bug Fixes

* **vitest:** harden the detection of Storybook stories ([38c9bd4](https://github.com/argos-ci/argos-javascript/commit/38c9bd4b048282dd63c5e230f4af7d99257e7611))


## [4.2.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%404.2.0...%40argos-ci%2Futil%404.2.1) (2026-09-30)

**Note:** Version bump only for package @argos-ci/util





# [4.2.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Futil%404.1.0...%40argos-ci%2Futil%404.2.0) (2026-09-04)

### Features

* record the capture order of screenshots ([47127b0](https://github.com/argos-ci/argos-javascript/commit/47127b059426956de250ebc2cf49aaeccb836542))


# [4.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@4.0.4...@argos-ci/util@4.1.0) (2026-07-25)


### Features

* expose a baseName option to set fallback baselines ([ab26668](https://github.com/argos-ci/argos-javascript/commit/ab26668e3a40ba405e7ca9143c5df9398d47fb73))





## [4.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@4.0.3...@argos-ci/util@4.0.4) (2026-07-09)

**Note:** Version bump only for package @argos-ci/util





## [4.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@4.0.2...@argos-ci/util@4.0.3) (2026-07-09)

**Note:** Version bump only for package @argos-ci/util





## [4.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@4.0.1...@argos-ci/util@4.0.2) (2026-07-09)

**Note:** Version bump only for package @argos-ci/util





## [4.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@4.0.0...@argos-ci/util@4.0.1) (2026-07-09)

**Note:** Version bump only for package @argos-ci/util





# [4.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@3.4.0...@argos-ci/util@4.0.0) (2026-05-11)


### Features

* require Node.js v22+ ([460a431](https://github.com/argos-ci/argos-javascript/commit/460a431ffb003a743bfab8af6e8451da45483bfd))


### BREAKING CHANGES

* Node.js 22+ required





# [3.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@3.3.0...@argos-ci/util@3.4.0) (2026-03-27)


### Features

* **storybook:** extract story metadata ([1939699](https://github.com/argos-ci/argos-javascript/commit/1939699dbc470305297a1f9b21975de9e5b8b051))





# [3.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@3.2.0...@argos-ci/util@3.3.0) (2026-03-18)


### Features

* add tags support ([63d21fa](https://github.com/argos-ci/argos-javascript/commit/63d21fa8728cc5131ec1302bd17db939b15e34f5))





# [3.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@3.1.1...@argos-ci/util@3.2.0) (2025-11-03)


### Features

* **playwright:** support aria snapshots ([06fe7df](https://github.com/argos-ci/argos-javascript/commit/06fe7df8f2080146c1c3c01085fe7712555e3cd5))





## [3.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@3.1.0...@argos-ci/util@3.1.1) (2025-10-05)


### Bug Fixes

* **windows:** sanitize screenshot path to be safe ([1543c91](https://github.com/argos-ci/argos-javascript/commit/1543c916235a6c2269b67d9a995ba4fb307ce775))





# [3.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@3.0.0...@argos-ci/util@3.1.0) (2025-08-16)


### Features

* **playwright:** support test annotations ([e454086](https://github.com/argos-ci/argos-javascript/commit/e454086fbe408f7087cc0c7e07bbdb8f65429be5))





# [3.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.3.3...@argos-ci/util@3.0.0) (2025-08-02)


### Features

* require Node.js > 20 ([c894a82](https://github.com/argos-ci/argos-javascript/commit/c894a82c1b51acfced9892b32b31ebbf699282ca))


### BREAKING CHANGES

* Node.js v20 or higher is now required





## [2.3.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.3.2...@argos-ci/util@2.3.3) (2025-08-01)

**Note:** Version bump only for package @argos-ci/util





## [2.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.3.1...@argos-ci/util@2.3.2) (2025-07-14)

**Note:** Version bump only for package @argos-ci/util





## [2.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.3.0...@argos-ci/util@2.3.1) (2025-03-25)

**Note:** Version bump only for package @argos-ci/util





# [2.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.2.2...@argos-ci/util@2.3.0) (2025-01-18)


### Features

* support preview URL ([cb541de](https://github.com/argos-ci/argos-javascript/commit/cb541de9b1d75fcb797066578cc3cfe6e8d1d886))





## [2.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.2.1...@argos-ci/util@2.2.2) (2025-01-14)

**Note:** Version bump only for package @argos-ci/util





## [2.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.2.0...@argos-ci/util@2.2.1) (2024-12-03)

**Note:** Version bump only for package @argos-ci/util





# [2.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.1.2...@argos-ci/util@2.2.0) (2024-10-27)


### Features

* allow to customization stabilization options ([073c081](https://github.com/argos-ci/argos-javascript/commit/073c081228c6ef8f4bfed84a1caee6b44e6ae642))





## [2.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.1.1...@argos-ci/util@2.1.2) (2024-10-25)

**Note:** Version bump only for package @argos-ci/util





## [2.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.1.0...@argos-ci/util@2.1.1) (2024-08-24)

**Note:** Version bump only for package @argos-ci/util





# [2.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@2.0.0...@argos-ci/util@2.1.0) (2024-07-08)


### Features

* allow to specify a threshold to control diff sensitivity ([820bb30](https://github.com/argos-ci/argos-javascript/commit/820bb3090c72607588d2f5c0829aa50f9a947de3))
* support Playwright --repeat-each option ([3a7087f](https://github.com/argos-ci/argos-javascript/commit/3a7087f5ff208e5d8a7e503005352cc0f5210ee7))





# [2.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@1.2.1...@argos-ci/util@2.0.0) (2024-04-05)


### Features

* upgrade dependencies ([dd66e29](https://github.com/argos-ci/argos-javascript/commit/dd66e29986fab384557e9be74ee5c8e8aad72d82))


### BREAKING CHANGES

* Node.js v18 or higher is required.





## [1.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@1.2.0...@argos-ci/util@1.2.1) (2024-02-15)


### Bug Fixes

* **playwright:** avoid failing if git command fails ([ac5dc80](https://github.com/argos-ci/argos-javascript/commit/ac5dc80e25dc69c988f9b51ec12304ce1c5fcea7))





# [1.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@1.1.0...@argos-ci/util@1.2.0) (2023-12-27)


### Features

* **cypress:** simplify setup ([de75af6](https://github.com/argos-ci/argos-javascript/commit/de75af62ba57a7cb9512435dd4c494fbfa42c927))





# [1.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/util@1.0.0...@argos-ci/util@1.1.0) (2023-11-07)


### Features

* **playwright:** support playwright trace ([d194e04](https://github.com/argos-ci/argos-javascript/commit/d194e0449cff224b4b9f984ca9ac0bdb8c130394))
