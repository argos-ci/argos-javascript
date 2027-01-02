# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [8.1.6](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.1.5...%40argos-ci%2Fcypress%408.1.6) (2027-01-02)

**Note:** Version bump only for package @argos-ci/cypress





## [8.1.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.1.4...%40argos-ci%2Fcypress%408.1.5) (2026-12-31)

**Note:** Version bump only for package @argos-ci/cypress





## [8.1.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.1.3...%40argos-ci%2Fcypress%408.1.4) (2026-12-24)

**Note:** Version bump only for package @argos-ci/cypress





## [8.1.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.1.2...%40argos-ci%2Fcypress%408.1.3) (2026-12-18)

**Note:** Version bump only for package @argos-ci/cypress





## [8.1.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.1.1...%40argos-ci%2Fcypress%408.1.2) (2026-12-16)

**Note:** Version bump only for package @argos-ci/cypress





## [8.1.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.1.0...%40argos-ci%2Fcypress%408.1.1) (2026-12-16)

**Note:** Version bump only for package @argos-ci/cypress





# [8.1.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.0.4...%40argos-ci%2Fcypress%408.1.0) (2026-12-15)

### Features

* record the page language in screenshot metadata ([300ae6a](https://github.com/argos-ci/argos-javascript/commit/300ae6a7e5d1c710f9d8ec9431a59576022cbce2))


## [8.0.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.0.3...%40argos-ci%2Fcypress%408.0.4) (2026-12-14)

**Note:** Version bump only for package @argos-ci/cypress





## [8.0.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.0.2...%40argos-ci%2Fcypress%408.0.3) (2026-12-06)

**Note:** Version bump only for package @argos-ci/cypress





## [8.0.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.0.1...%40argos-ci%2Fcypress%408.0.2) (2026-12-02)

**Note:** Version bump only for package @argos-ci/cypress





## [8.0.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%408.0.0...%40argos-ci%2Fcypress%408.0.1) (2026-12-02)

**Note:** Version bump only for package @argos-ci/cypress





# [8.0.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.6.5...%40argos-ci%2Fcypress%408.0.0) (2026-12-01)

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


## [7.6.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.6.4...%40argos-ci%2Fcypress%407.6.5) (2026-12-01)

**Note:** Version bump only for package @argos-ci/cypress





## [7.6.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.6.3...%40argos-ci%2Fcypress%407.6.4) (2026-11-30)

**Note:** Version bump only for package @argos-ci/cypress





## [7.6.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.6.2...%40argos-ci%2Fcypress%407.6.3) (2026-11-26)

**Note:** Version bump only for package @argos-ci/cypress





## [7.6.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.6.1...%40argos-ci%2Fcypress%407.6.2) (2026-11-22)

**Note:** Version bump only for package @argos-ci/cypress





## [7.6.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.6.0...%40argos-ci%2Fcypress%407.6.1) (2026-11-19)

**Note:** Version bump only for package @argos-ci/cypress





# [7.6.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.5.0...%40argos-ci%2Fcypress%407.6.0) (2026-11-17)

### Features

* add a `description` option to screenshots ([c4e6c95](https://github.com/argos-ci/argos-javascript/commit/c4e6c955160e6152fca072bb32099828d92a5a7b))
* **cypress:** add ignoreUploadFailures option ([65de655](https://github.com/argos-ci/argos-javascript/commit/65de6558c5268729c73da25dfbd5941e3245912f))


# [7.5.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.4.0...%40argos-ci%2Fcypress%407.5.0) (2026-11-16)

### Features

* add a `padding` option to element screenshots ([8eba107](https://github.com/argos-ci/argos-javascript/commit/8eba107e310fb8dfec99bb35ee5cff3a220867de))


# [7.4.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.3.0...%40argos-ci%2Fcypress%407.4.0) (2026-10-21)

### Bug Fixes

* **cypress:** keep default blackout selector when passing `blackout` ([f72211e](https://github.com/argos-ci/argos-javascript/commit/f72211ef8186a17875c9f41500cb4a375d4bab53))
* **cypress:** keep metadata when passing `onAfterScreenshot` ([d9b3695](https://github.com/argos-ci/argos-javascript/commit/d9b3695613efd4fc7192119dc6bfa486ac8992a4))

### Features

* add `hide` and `remove` screenshot options ([971e056](https://github.com/argos-ci/argos-javascript/commit/971e056c57596d4927d8be5e6b3d2e5367af6cf8))


# [7.3.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.2.4...%40argos-ci%2Fcypress%407.3.0) (2026-10-16)

### Features

* **cypress:** support Cypress 16 ([18a5937](https://github.com/argos-ci/argos-javascript/commit/18a5937e243ac94a444736825e070a38964b3f6a)), closes [#387](https://github.com/argos-ci/argos-javascript/issues/387)


## [7.2.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.2.3...%40argos-ci%2Fcypress%407.2.4) (2026-10-04)

**Note:** Version bump only for package @argos-ci/cypress





## [7.2.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.2.2...%40argos-ci%2Fcypress%407.2.3) (2026-09-30)

**Note:** Version bump only for package @argos-ci/cypress





## [7.2.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.2.1...%40argos-ci%2Fcypress%407.2.2) (2026-09-13)

**Note:** Version bump only for package @argos-ci/cypress





## [7.2.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.2.0...%40argos-ci%2Fcypress%407.2.1) (2026-09-11)

**Note:** Version bump only for package @argos-ci/cypress





# [7.2.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.1.6...%40argos-ci%2Fcypress%407.2.0) (2026-09-04)

### Features

* record the capture order of screenshots ([47127b0](https://github.com/argos-ci/argos-javascript/commit/47127b059426956de250ebc2cf49aaeccb836542))


## [7.1.6](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.1.5...%40argos-ci%2Fcypress%407.1.6) (2026-08-26)

**Note:** Version bump only for package @argos-ci/cypress





## [7.1.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.1.4...%40argos-ci%2Fcypress%407.1.5) (2026-08-13)

**Note:** Version bump only for package @argos-ci/cypress





## [7.1.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.1.3...%40argos-ci%2Fcypress%407.1.4) (2026-08-11)

**Note:** Version bump only for package @argos-ci/cypress





## [7.1.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.1.2...%40argos-ci%2Fcypress%407.1.3) (2026-08-08)

**Note:** Version bump only for package @argos-ci/cypress





## [7.1.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fcypress%407.1.1...%40argos-ci%2Fcypress%407.1.2) (2026-08-02)

**Note:** Version bump only for package @argos-ci/cypress





## [7.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.1.0...@argos-ci/cypress@7.1.1) (2026-07-31)

**Note:** Version bump only for package @argos-ci/cypress





# [7.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.22...@argos-ci/cypress@7.1.0) (2026-07-25)


### Features

* expose a baseName option to set fallback baselines ([ab26668](https://github.com/argos-ci/argos-javascript/commit/ab26668e3a40ba405e7ca9143c5df9398d47fb73))
* **playwright:** warn when recommended Chromium launch options are missing ([a8f6c55](https://github.com/argos-ci/argos-javascript/commit/a8f6c556362962da57eb0e6d21f18ee2bf622a09))





## [7.0.22](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.21...@argos-ci/cypress@7.0.22) (2026-07-23)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.21](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.20...@argos-ci/cypress@7.0.21) (2026-07-12)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.20](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.19...@argos-ci/cypress@7.0.20) (2026-07-10)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.19](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.18...@argos-ci/cypress@7.0.19) (2026-07-09)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.18](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.17...@argos-ci/cypress@7.0.18) (2026-07-09)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.17](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.16...@argos-ci/cypress@7.0.17) (2026-07-09)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.16](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.15...@argos-ci/cypress@7.0.16) (2026-07-09)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.15](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.14...@argos-ci/cypress@7.0.15) (2026-07-04)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.14](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.13...@argos-ci/cypress@7.0.14) (2026-07-03)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.13](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.12...@argos-ci/cypress@7.0.13) (2026-07-01)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.12](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.11...@argos-ci/cypress@7.0.12) (2026-06-29)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.10...@argos-ci/cypress@7.0.11) (2026-06-26)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.9...@argos-ci/cypress@7.0.10) (2026-06-26)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.8...@argos-ci/cypress@7.0.9) (2026-06-23)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.7...@argos-ci/cypress@7.0.8) (2026-06-21)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.6...@argos-ci/cypress@7.0.7) (2026-06-20)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.5...@argos-ci/cypress@7.0.6) (2026-06-10)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.4...@argos-ci/cypress@7.0.5) (2026-05-28)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.3...@argos-ci/cypress@7.0.4) (2026-05-26)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.2...@argos-ci/cypress@7.0.3) (2026-05-23)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.1...@argos-ci/cypress@7.0.2) (2026-05-21)

**Note:** Version bump only for package @argos-ci/cypress





## [7.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@7.0.0...@argos-ci/cypress@7.0.1) (2026-05-20)

**Note:** Version bump only for package @argos-ci/cypress





# [7.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.3.6...@argos-ci/cypress@7.0.0) (2026-05-11)


### Features

* require Node.js v22+ ([460a431](https://github.com/argos-ci/argos-javascript/commit/460a431ffb003a743bfab8af6e8451da45483bfd))


### BREAKING CHANGES

* Node.js 22+ required





## [6.3.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.3.5...@argos-ci/cypress@6.3.6) (2026-05-09)


### Bug Fixes

* **cypress:** correct ESM `/task` import ([#295](https://github.com/argos-ci/argos-javascript/issues/295)) ([80da601](https://github.com/argos-ci/argos-javascript/commit/80da601d0c8c0e340fc16e6ac714f9047bcffeab))





## [6.3.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.3.4...@argos-ci/cypress@6.3.5) (2026-05-03)

**Note:** Version bump only for package @argos-ci/cypress





## [6.3.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.3.3...@argos-ci/cypress@6.3.4) (2026-05-02)

**Note:** Version bump only for package @argos-ci/cypress





## [6.3.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.3.2...@argos-ci/cypress@6.3.3) (2026-04-17)

**Note:** Version bump only for package @argos-ci/cypress





## [6.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.3.1...@argos-ci/cypress@6.3.2) (2026-03-29)

**Note:** Version bump only for package @argos-ci/cypress





## [6.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.3.0...@argos-ci/cypress@6.3.1) (2026-03-27)

**Note:** Version bump only for package @argos-ci/cypress





# [6.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.12...@argos-ci/cypress@6.3.0) (2026-03-18)


### Features

* add tags support ([63d21fa](https://github.com/argos-ci/argos-javascript/commit/63d21fa8728cc5131ec1302bd17db939b15e34f5))





## [6.2.12](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.11...@argos-ci/cypress@6.2.12) (2026-02-20)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.10...@argos-ci/cypress@6.2.11) (2026-02-20)


### Bug Fixes

* **cypress:** fix invalid retries ([28aa0fb](https://github.com/argos-ci/argos-javascript/commit/28aa0fba18e105e0552c0f5745908fba17a12cb4))





## [6.2.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.9...@argos-ci/cypress@6.2.10) (2026-01-31)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.8...@argos-ci/cypress@6.2.9) (2026-01-15)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.7...@argos-ci/cypress@6.2.8) (2026-01-13)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.6...@argos-ci/cypress@6.2.7) (2026-01-12)


### Bug Fixes

* **cypress:** support Cypress v15 ([f72d614](https://github.com/argos-ci/argos-javascript/commit/f72d61478e2cb3477e56a04e68fd6201b53fce21))





## [6.2.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.5...@argos-ci/cypress@6.2.6) (2025-12-15)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.4...@argos-ci/cypress@6.2.5) (2025-12-14)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.3...@argos-ci/cypress@6.2.4) (2025-12-14)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.2...@argos-ci/cypress@6.2.3) (2025-12-13)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.1...@argos-ci/cypress@6.2.2) (2025-11-19)

**Note:** Version bump only for package @argos-ci/cypress





## [6.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.2.0...@argos-ci/cypress@6.2.1) (2025-11-03)

**Note:** Version bump only for package @argos-ci/cypress





# [6.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.1.5...@argos-ci/cypress@6.2.0) (2025-10-30)


### Features

* **storybook:** support Storybook v10 and Vitest 4 ([f988c7e](https://github.com/argos-ci/argos-javascript/commit/f988c7e4ecafb96a4a00be9389e1add505860df8)), closes [#239](https://github.com/argos-ci/argos-javascript/issues/239)





## [6.1.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.1.4...@argos-ci/cypress@6.1.5) (2025-10-24)

**Note:** Version bump only for package @argos-ci/cypress





## [6.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.1.3...@argos-ci/cypress@6.1.4) (2025-10-24)

**Note:** Version bump only for package @argos-ci/cypress





## [6.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.1.2...@argos-ci/cypress@6.1.3) (2025-10-05)

**Note:** Version bump only for package @argos-ci/cypress





## [6.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.1.1...@argos-ci/cypress@6.1.2) (2025-09-27)

**Note:** Version bump only for package @argos-ci/cypress





## [6.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.1.0...@argos-ci/cypress@6.1.1) (2025-09-17)

**Note:** Version bump only for package @argos-ci/cypress





# [6.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.0.7...@argos-ci/cypress@6.1.0) (2025-09-11)


### Features

* **cypress:** expose individual event handlers ([66e476f](https://github.com/argos-ci/argos-javascript/commit/66e476fe1bf063d9fae958097f3bc6c0869411e6))





## [6.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.0.6...@argos-ci/cypress@6.0.7) (2025-09-09)

**Note:** Version bump only for package @argos-ci/cypress





## [6.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.0.5...@argos-ci/cypress@6.0.6) (2025-08-27)

**Note:** Version bump only for package @argos-ci/cypress





## [6.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.0.4...@argos-ci/cypress@6.0.5) (2025-08-26)

**Note:** Version bump only for package @argos-ci/cypress





## [6.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.0.3...@argos-ci/cypress@6.0.4) (2025-08-22)

**Note:** Version bump only for package @argos-ci/cypress





## [6.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.0.2...@argos-ci/cypress@6.0.3) (2025-08-16)

**Note:** Version bump only for package @argos-ci/cypress





## [6.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.0.1...@argos-ci/cypress@6.0.2) (2025-08-13)

**Note:** Version bump only for package @argos-ci/cypress





## [6.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@6.0.0...@argos-ci/cypress@6.0.1) (2025-08-11)

**Note:** Version bump only for package @argos-ci/cypress





# [6.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@5.0.7...@argos-ci/cypress@6.0.0) (2025-08-02)


### Features

* require Node.js > 20 ([c894a82](https://github.com/argos-ci/argos-javascript/commit/c894a82c1b51acfced9892b32b31ebbf699282ca))


### BREAKING CHANGES

* Node.js v20 or higher is now required





## [5.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@5.0.6...@argos-ci/cypress@5.0.7) (2025-08-02)

**Note:** Version bump only for package @argos-ci/cypress





## [5.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@5.0.5...@argos-ci/cypress@5.0.6) (2025-08-01)

**Note:** Version bump only for package @argos-ci/cypress





## [5.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@5.0.4...@argos-ci/cypress@5.0.5) (2025-07-30)


### Bug Fixes

* disable loadImageSrcset if not using the viewport option ([0ea7677](https://github.com/argos-ci/argos-javascript/commit/0ea7677419fc3239b355e396e1984746017bef44))





## [5.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@5.0.3...@argos-ci/cypress@5.0.4) (2025-07-23)

**Note:** Version bump only for package @argos-ci/cypress





## [5.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@5.0.2...@argos-ci/cypress@5.0.3) (2025-07-22)

**Note:** Version bump only for package @argos-ci/cypress





## [5.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@5.0.1...@argos-ci/cypress@5.0.2) (2025-07-14)


### Bug Fixes

* **cypress:** fix issue when running cypress in docker on GA ([597eea2](https://github.com/argos-ci/argos-javascript/commit/597eea2d679ec6540201e7629b8a20403b0acefb))





## [5.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@5.0.0...@argos-ci/cypress@5.0.1) (2025-07-14)


### Bug Fixes

* **cypress:** fix undefined name ([a781652](https://github.com/argos-ci/argos-javascript/commit/a7816521d4f4092208d33bed9f721d704ad4c1f6))





# [5.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@4.0.5...@argos-ci/cypress@5.0.0) (2025-07-14)


### Bug Fixes

* **cypress:** use Argos name as screenshot name ([3107e90](https://github.com/argos-ci/argos-javascript/commit/3107e904e3caa683273313e5a2a9154fa829b4f2))


### BREAKING CHANGES

* **cypress:** Screenshot taken with `@argos/cypress` will change of name after upgrade





## [4.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@4.0.4...@argos-ci/cypress@4.0.5) (2025-07-05)

**Note:** Version bump only for package @argos-ci/cypress





## [4.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@4.0.3...@argos-ci/cypress@4.0.4) (2025-05-15)

**Note:** Version bump only for package @argos-ci/cypress





## [4.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@4.0.2...@argos-ci/cypress@4.0.3) (2025-04-12)

**Note:** Version bump only for package @argos-ci/cypress





## [4.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@4.0.1...@argos-ci/cypress@4.0.2) (2025-04-01)

**Note:** Version bump only for package @argos-ci/cypress





## [4.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@4.0.0...@argos-ci/cypress@4.0.1) (2025-03-26)

**Note:** Version bump only for package @argos-ci/cypress





# [4.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@3.4.0...@argos-ci/cypress@4.0.0) (2025-03-25)


### Features

* allow to disable every stabilization plugin ([60245ab](https://github.com/argos-ci/argos-javascript/commit/60245ab90a22ce2abd309761de6ac14fa5293e2d))


### BREAKING CHANGES

* `options.stabilize` has changed and now accepts any stabilization plugin





# [3.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@3.3.3...@argos-ci/cypress@3.4.0) (2025-03-22)


### Features

* split stabilization into plugins ([982e4e0](https://github.com/argos-ci/argos-javascript/commit/982e4e081fa30b83ff80d5d58c1644f4d10bbb8f))





## [3.3.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@3.3.2...@argos-ci/cypress@3.3.3) (2025-03-20)

**Note:** Version bump only for package @argos-ci/cypress





## [3.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@3.3.1...@argos-ci/cypress@3.3.2) (2025-03-20)


### Bug Fixes

* fix image size restoration ([28d1834](https://github.com/argos-ci/argos-javascript/commit/28d1834a08d9a88c0e1f7b01c61035bbfc190d3e))





## [3.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@3.3.0...@argos-ci/cypress@3.3.1) (2025-03-20)

**Note:** Version bump only for package @argos-ci/cypress





# [3.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@3.2.0...@argos-ci/cypress@3.3.0) (2025-03-20)


### Features

* stabilize image sizes ([1c2ed33](https://github.com/argos-ci/argos-javascript/commit/1c2ed33563f04b142d1895199240d7ad046f9dea))





# [3.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@3.1.0...@argos-ci/cypress@3.2.0) (2025-01-21)


### Features

* **cypress:** support Cypress v14 ([2c92690](https://github.com/argos-ci/argos-javascript/commit/2c926901e61b599cd9cda9b9dbeff5ebf120ec3f)), closes [#176](https://github.com/argos-ci/argos-javascript/issues/176)





# [3.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@3.0.0...@argos-ci/cypress@3.1.0) (2025-01-18)


### Features

* support preview URL ([cb541de](https://github.com/argos-ci/argos-javascript/commit/cb541de9b1d75fcb797066578cc3cfe6e8d1d886))





# [3.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.3.4...@argos-ci/cypress@3.0.0) (2025-01-18)

**Note:** Version bump only for package @argos-ci/cypress





## [2.3.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.3.3...@argos-ci/cypress@2.3.4) (2025-01-14)

**Note:** Version bump only for package @argos-ci/cypress





## [2.3.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.3.2...@argos-ci/cypress@2.3.3) (2024-12-03)

**Note:** Version bump only for package @argos-ci/cypress





## [2.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.3.1...@argos-ci/cypress@2.3.2) (2024-12-03)

**Note:** Version bump only for package @argos-ci/cypress





## [2.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.3.0...@argos-ci/cypress@2.3.1) (2024-11-20)

**Note:** Version bump only for package @argos-ci/cypress





# [2.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.2.7...@argos-ci/cypress@2.3.0) (2024-10-27)


### Features

* allow to customization stabilization options ([073c081](https://github.com/argos-ci/argos-javascript/commit/073c081228c6ef8f4bfed84a1caee6b44e6ae642))
* **cypress:** improve stability debugging ([98f8996](https://github.com/argos-ci/argos-javascript/commit/98f8996c54fde0a9cbd0e4d9200b2769a97d92f4)), closes [#133](https://github.com/argos-ci/argos-javascript/issues/133)





## [2.2.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.2.6...@argos-ci/cypress@2.2.7) (2024-10-25)

**Note:** Version bump only for package @argos-ci/cypress





## [2.2.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.2.5...@argos-ci/cypress@2.2.6) (2024-10-21)

**Note:** Version bump only for package @argos-ci/cypress





## [2.2.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.2.4...@argos-ci/cypress@2.2.5) (2024-10-14)

**Note:** Version bump only for package @argos-ci/cypress





## [2.2.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.2.3...@argos-ci/cypress@2.2.4) (2024-10-11)

**Note:** Version bump only for package @argos-ci/cypress





## [2.2.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.2.2...@argos-ci/cypress@2.2.3) (2024-10-08)

**Note:** Version bump only for package @argos-ci/cypress





## [2.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.2.1...@argos-ci/cypress@2.2.2) (2024-09-25)

**Note:** Version bump only for package @argos-ci/cypress





## [2.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.2.0...@argos-ci/cypress@2.2.1) (2024-09-08)

**Note:** Version bump only for package @argos-ci/cypress





# [2.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.1.5...@argos-ci/cypress@2.2.0) (2024-09-02)


### Features

* collect test report infos in cypress and playwright ([bc275a2](https://github.com/argos-ci/argos-javascript/commit/bc275a2ad1230bfd9a1aba9d85f86b780333f4a9))





## [2.1.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.1.4...@argos-ci/cypress@2.1.5) (2024-09-01)

**Note:** Version bump only for package @argos-ci/cypress





## [2.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.1.3...@argos-ci/cypress@2.1.4) (2024-08-31)

**Note:** Version bump only for package @argos-ci/cypress





## 2.1.3 (2024-08-29)

**Note:** Version bump only for package @argos-ci/cypress





## [2.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.1.1...@argos-ci/cypress@2.1.2) (2024-08-24)

**Note:** Version bump only for package @argos-ci/cypress





## [2.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.1.0...@argos-ci/cypress@2.1.1) (2024-07-31)

**Note:** Version bump only for package @argos-ci/cypress





# [2.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.0.5...@argos-ci/cypress@2.1.0) (2024-07-08)


### Features

* allow to specify a threshold to control diff sensitivity ([820bb30](https://github.com/argos-ci/argos-javascript/commit/820bb3090c72607588d2f5c0829aa50f9a947de3))
* support Playwright --repeat-each option ([3a7087f](https://github.com/argos-ci/argos-javascript/commit/3a7087f5ff208e5d8a7e503005352cc0f5210ee7))





## [2.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.0.4...@argos-ci/cypress@2.0.5) (2024-06-16)

**Note:** Version bump only for package @argos-ci/cypress





## [2.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.0.3...@argos-ci/cypress@2.0.4) (2024-06-04)

**Note:** Version bump only for package @argos-ci/cypress





## [2.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.0.2...@argos-ci/cypress@2.0.3) (2024-05-25)

**Note:** Version bump only for package @argos-ci/cypress





## [2.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.0.1...@argos-ci/cypress@2.0.2) (2024-05-04)

**Note:** Version bump only for package @argos-ci/cypress





## [2.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@2.0.0...@argos-ci/cypress@2.0.1) (2024-04-15)

**Note:** Version bump only for package @argos-ci/cypress





# [2.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.5.5...@argos-ci/cypress@2.0.0) (2024-04-05)


### Features

* upgrade dependencies ([dd66e29](https://github.com/argos-ci/argos-javascript/commit/dd66e29986fab384557e9be74ee5c8e8aad72d82))


### BREAKING CHANGES

* Node.js v18 or higher is required.





## [1.5.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.5.4...@argos-ci/cypress@1.5.5) (2024-03-27)


### Bug Fixes

* **cypress:** fix types ([640fc63](https://github.com/argos-ci/argos-javascript/commit/640fc6339f64f9d31a8ae161e5d5d4f4bcf2763a))





## [1.5.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.5.3...@argos-ci/cypress@1.5.4) (2024-03-15)

**Note:** Version bump only for package @argos-ci/cypress





## [1.5.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.5.2...@argos-ci/cypress@1.5.3) (2024-02-22)

**Note:** Version bump only for package @argos-ci/cypress





## [1.5.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.5.1...@argos-ci/cypress@1.5.2) (2024-02-15)

**Note:** Version bump only for package @argos-ci/cypress





## [1.5.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.5.0...@argos-ci/cypress@1.5.1) (2024-02-03)

**Note:** Version bump only for package @argos-ci/cypress





# [1.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.4.0...@argos-ci/cypress@1.5.0) (2024-02-02)


### Bug Fixes

* **cypress:** rename screenshots with retries ([0bf532b](https://github.com/argos-ci/argos-javascript/commit/0bf532bde63a4972a2bcd5158c946e6e2c4e1445))


### Features

* **cypress:** track retries ([070d380](https://github.com/argos-ci/argos-javascript/commit/070d38094f3e20afa7ef7c0a28c94364f51a4eac))





# [1.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.3.4...@argos-ci/cypress@1.4.0) (2024-01-30)


### Features

* support no node_modules folder ([#109](https://github.com/argos-ci/argos-javascript/issues/109)) ([66aa120](https://github.com/argos-ci/argos-javascript/commit/66aa120b94a8990b3ce549d101ad733ac9bfd929))





## [1.3.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.3.3...@argos-ci/cypress@1.3.4) (2024-01-25)

**Note:** Version bump only for package @argos-ci/cypress





## [1.3.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.3.2...@argos-ci/cypress@1.3.3) (2024-01-24)

**Note:** Version bump only for package @argos-ci/cypress





## [1.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.3.1...@argos-ci/cypress@1.3.2) (2024-01-08)

**Note:** Version bump only for package @argos-ci/cypress





## [1.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.3.0...@argos-ci/cypress@1.3.1) (2024-01-05)

**Note:** Version bump only for package @argos-ci/cypress





# [1.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.2.2...@argos-ci/cypress@1.3.0) (2023-12-27)


### Features

* **cypress:** simplify setup ([de75af6](https://github.com/argos-ci/argos-javascript/commit/de75af62ba57a7cb9512435dd4c494fbfa42c927))





## [1.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.2.1...@argos-ci/cypress@1.2.2) (2023-12-21)

**Note:** Version bump only for package @argos-ci/cypress





## [1.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.2.0...@argos-ci/cypress@1.2.1) (2023-12-15)


### Bug Fixes

* **cypress:** improve compatibility with bundlers ([366b39c](https://github.com/argos-ci/argos-javascript/commit/366b39c374f9297cab53fb3919f63808cd13fcce))





# [1.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.1.2...@argos-ci/cypress@1.2.0) (2023-12-13)


### Features

* add argosCSS option to inject custom CSS ([9ab7efd](https://github.com/argos-ci/argos-javascript/commit/9ab7efd9b7573657a92d73010e2d5bbddfced353))
* reset argos changes after screenshot ([23c4a3d](https://github.com/argos-ci/argos-javascript/commit/23c4a3d60c8d3b1d8357847d5589d3765be241a9))


### Performance Improvements

* avoid multiple script injection ([12e0748](https://github.com/argos-ci/argos-javascript/commit/12e074816fe14e24e0ecdfd673b2908e060713ca))





## [1.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.1.1...@argos-ci/cypress@1.1.2) (2023-11-27)

**Note:** Version bump only for package @argos-ci/cypress





## [1.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.1.0...@argos-ci/cypress@1.1.1) (2023-11-24)

**Note:** Version bump only for package @argos-ci/cypress





# [1.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.0.3...@argos-ci/cypress@1.1.0) (2023-11-17)


### Bug Fixes

* **cypress:** fix typescript ([0a6f598](https://github.com/argos-ci/argos-javascript/commit/0a6f598ac3cc37a7693f5841547de44757d34cee))


### Features

* stabilize sticky & fixed elements in full page ([5f01dd9](https://github.com/argos-ci/argos-javascript/commit/5f01dd962a3a7a010eb2df8340d37e9d720c250b))





## [1.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.0.2...@argos-ci/cypress@1.0.3) (2023-11-09)

**Note:** Version bump only for package @argos-ci/cypress





## [1.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.0.1...@argos-ci/cypress@1.0.2) (2023-11-07)

**Note:** Version bump only for package @argos-ci/cypress





## [1.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/cypress@1.0.0...@argos-ci/cypress@1.0.1) (2023-11-03)


### Bug Fixes

* address Cypress `require.resolve` issue ([7aae22b](https://github.com/argos-ci/argos-javascript/commit/7aae22bec58db5d61628e359e59f8fc6eea6ec26))
* **cypress:** compatibility with esm bundlers ([fbf3d91](https://github.com/argos-ci/argos-javascript/commit/fbf3d91fc988de69d89513b088ef5d9aabf83fae))





# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [0.0.8](https://github.com/argos-ci/argos-cypress/compare/v0.0.7...v0.0.8) (2023-09-21)


### Features

* disable spellcheck in argosScreenshot ([#19](https://github.com/argos-ci/argos-cypress/issues/19)) ([e8e4144](https://github.com/argos-ci/argos-cypress/commit/e8e41440e97485a5b8995c4c30b460de1828c6a4))

### [0.0.7](https://github.com/argos-ci/argos-cypress/compare/v0.0.6...v0.0.7) (2023-06-21)


### Features

* add default screenshot folder ([044e123](https://github.com/argos-ci/argos-cypress/commit/044e1231589177de0cb48d14fa42c779bf6be2ee))
* fix old link ([2fa6da0](https://github.com/argos-ci/argos-cypress/commit/2fa6da0da7352255b1531246db87d6e9154cc5e8))
* stabilize images before screenshot ([#17](https://github.com/argos-ci/argos-cypress/issues/17)) ([0744826](https://github.com/argos-ci/argos-cypress/commit/07448262343cac7570b3be7220ede1188aa9f53b))

### [0.0.6](https://github.com/argos-ci/argos-cypress/compare/v0.0.5...v0.0.6) (2022-12-01)


### Features

* add data-test-no-radius integration ([b787e80](https://github.com/argos-ci/argos-cypress/commit/b787e8020299c42be3f30fd019d93d3fba99f893))

### [0.0.5](https://github.com/argos-ci/argos-cypress/compare/v0.0.4...v0.0.5) (2022-10-24)

### [0.0.4](https://github.com/argos-ci/argos-cypress/compare/v0.0.3...v0.0.4) (2022-09-20)


### Bug Fixes

* **types:** make argosScreenshot options param optional ([#10](https://github.com/argos-ci/argos-cypress/issues/10)) ([3cee1a6](https://github.com/argos-ci/argos-cypress/commit/3cee1a61b5999708e5d7a1590502a6bfe2427c26))

### [0.0.3](https://github.com/argos-ci/argos-cypress/compare/v0.0.2...v0.0.3) (2022-09-02)


### Features

* do not take screenshots in argos folder ([27c594e](https://github.com/argos-ci/argos-cypress/commit/27c594ea7c0316a7b9490b73699b1b87e7d8ace3))


### Bug Fixes

* **deps:** add peer dependencies ([9fba937](https://github.com/argos-ci/argos-cypress/commit/9fba9376ffe31f5f9b0e77e6e28d25ec15307885))

### [0.0.2](https://github.com/argos-ci/argos-cypress/compare/v0.0.1...v0.0.2) (2022-08-30)


### Features

* respect cypress defaults ([338df6f](https://github.com/argos-ci/argos-cypress/commit/338df6f6225f072306bff2edfa94cefdcc8009f7))


### Bug Fixes

* fix compat with create-react-app ([8e682ce](https://github.com/argos-ci/argos-cypress/commit/8e682ce40d19d646300ac604959220b6a33c4545))

### 0.0.1 (2022-08-30)

Initial version
