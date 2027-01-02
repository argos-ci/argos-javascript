# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [7.1.6](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.1.5...%40argos-ci%2Fpuppeteer%407.1.6) (2027-01-02)

**Note:** Version bump only for package @argos-ci/puppeteer





## [7.1.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.1.4...%40argos-ci%2Fpuppeteer%407.1.5) (2026-12-31)

**Note:** Version bump only for package @argos-ci/puppeteer





## [7.1.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.1.3...%40argos-ci%2Fpuppeteer%407.1.4) (2026-12-24)

**Note:** Version bump only for package @argos-ci/puppeteer





## [7.1.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.1.2...%40argos-ci%2Fpuppeteer%407.1.3) (2026-12-18)

**Note:** Version bump only for package @argos-ci/puppeteer





## [7.1.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.1.1...%40argos-ci%2Fpuppeteer%407.1.2) (2026-12-16)

**Note:** Version bump only for package @argos-ci/puppeteer





## [7.1.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.1.0...%40argos-ci%2Fpuppeteer%407.1.1) (2026-12-16)

**Note:** Version bump only for package @argos-ci/puppeteer





# [7.1.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.0.4...%40argos-ci%2Fpuppeteer%407.1.0) (2026-12-15)

### Features

* record the page language in screenshot metadata ([300ae6a](https://github.com/argos-ci/argos-javascript/commit/300ae6a7e5d1c710f9d8ec9431a59576022cbce2))


## [7.0.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.0.3...%40argos-ci%2Fpuppeteer%407.0.4) (2026-12-14)

**Note:** Version bump only for package @argos-ci/puppeteer





## [7.0.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.0.2...%40argos-ci%2Fpuppeteer%407.0.3) (2026-12-06)

**Note:** Version bump only for package @argos-ci/puppeteer





## [7.0.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.0.1...%40argos-ci%2Fpuppeteer%407.0.2) (2026-12-02)

**Note:** Version bump only for package @argos-ci/puppeteer





## [7.0.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%407.0.0...%40argos-ci%2Fpuppeteer%407.0.1) (2026-12-02)

**Note:** Version bump only for package @argos-ci/puppeteer





# [7.0.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.4.5...%40argos-ci%2Fpuppeteer%407.0.0) (2026-12-01)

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


## [6.4.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.4.4...%40argos-ci%2Fpuppeteer%406.4.5) (2026-12-01)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.4.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.4.3...%40argos-ci%2Fpuppeteer%406.4.4) (2026-11-30)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.4.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.4.2...%40argos-ci%2Fpuppeteer%406.4.3) (2026-11-26)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.4.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.4.1...%40argos-ci%2Fpuppeteer%406.4.2) (2026-11-22)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.4.1](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.4.0...%40argos-ci%2Fpuppeteer%406.4.1) (2026-11-19)

**Note:** Version bump only for package @argos-ci/puppeteer





# [6.4.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.3.0...%40argos-ci%2Fpuppeteer%406.4.0) (2026-11-17)

### Features

* add a `description` option to screenshots ([c4e6c95](https://github.com/argos-ci/argos-javascript/commit/c4e6c955160e6152fca072bb32099828d92a5a7b))


# [6.3.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.2.0...%40argos-ci%2Fpuppeteer%406.3.0) (2026-11-16)

### Features

* add a `padding` option to element screenshots ([8eba107](https://github.com/argos-ci/argos-javascript/commit/8eba107e310fb8dfec99bb35ee5cff3a220867de))


# [6.2.0](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.12...%40argos-ci%2Fpuppeteer%406.2.0) (2026-10-21)

### Features

* add `hide` and `remove` screenshot options ([971e056](https://github.com/argos-ci/argos-javascript/commit/971e056c57596d4927d8be5e6b3d2e5367af6cf8))
* **puppeteer:** support the blackout helper and add `mask` option ([63990c0](https://github.com/argos-ci/argos-javascript/commit/63990c0d2f8083a76c1ec86fd16ec16d49256e9c))


## [6.1.12](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.11...%40argos-ci%2Fpuppeteer%406.1.12) (2026-10-16)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.11](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.10...%40argos-ci%2Fpuppeteer%406.1.11) (2026-10-04)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.10](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.9...%40argos-ci%2Fpuppeteer%406.1.10) (2026-09-30)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.9](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.8...%40argos-ci%2Fpuppeteer%406.1.9) (2026-09-13)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.8](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.7...%40argos-ci%2Fpuppeteer%406.1.8) (2026-09-11)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.7](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.6...%40argos-ci%2Fpuppeteer%406.1.7) (2026-09-04)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.6](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.5...%40argos-ci%2Fpuppeteer%406.1.6) (2026-08-26)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.5](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.4...%40argos-ci%2Fpuppeteer%406.1.5) (2026-08-13)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.4](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.3...%40argos-ci%2Fpuppeteer%406.1.4) (2026-08-11)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.3](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.2...%40argos-ci%2Fpuppeteer%406.1.3) (2026-08-08)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.2](https://github.com/argos-ci/argos-javascript/compare/%40argos-ci%2Fpuppeteer%406.1.1...%40argos-ci%2Fpuppeteer%406.1.2) (2026-08-02)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.1.0...@argos-ci/puppeteer@6.1.1) (2026-07-31)

**Note:** Version bump only for package @argos-ci/puppeteer





# [6.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.23...@argos-ci/puppeteer@6.1.0) (2026-07-25)


### Features

* expose a baseName option to set fallback baselines ([ab26668](https://github.com/argos-ci/argos-javascript/commit/ab26668e3a40ba405e7ca9143c5df9398d47fb73))
* **playwright:** warn when recommended Chromium launch options are missing ([a8f6c55](https://github.com/argos-ci/argos-javascript/commit/a8f6c556362962da57eb0e6d21f18ee2bf622a09))





## [6.0.23](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.22...@argos-ci/puppeteer@6.0.23) (2026-07-23)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.22](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.21...@argos-ci/puppeteer@6.0.22) (2026-07-20)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.21](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.20...@argos-ci/puppeteer@6.0.21) (2026-07-12)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.20](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.19...@argos-ci/puppeteer@6.0.20) (2026-07-10)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.19](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.18...@argos-ci/puppeteer@6.0.19) (2026-07-09)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.18](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.17...@argos-ci/puppeteer@6.0.18) (2026-07-09)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.17](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.16...@argos-ci/puppeteer@6.0.17) (2026-07-09)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.16](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.15...@argos-ci/puppeteer@6.0.16) (2026-07-09)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.15](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.14...@argos-ci/puppeteer@6.0.15) (2026-07-04)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.14](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.13...@argos-ci/puppeteer@6.0.14) (2026-07-03)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.13](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.12...@argos-ci/puppeteer@6.0.13) (2026-07-01)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.12](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.11...@argos-ci/puppeteer@6.0.12) (2026-06-29)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.10...@argos-ci/puppeteer@6.0.11) (2026-06-26)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.9...@argos-ci/puppeteer@6.0.10) (2026-06-26)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.8...@argos-ci/puppeteer@6.0.9) (2026-06-23)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.7...@argos-ci/puppeteer@6.0.8) (2026-06-21)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.6...@argos-ci/puppeteer@6.0.7) (2026-06-20)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.5...@argos-ci/puppeteer@6.0.6) (2026-06-10)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.4...@argos-ci/puppeteer@6.0.5) (2026-05-28)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.3...@argos-ci/puppeteer@6.0.4) (2026-05-26)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.2...@argos-ci/puppeteer@6.0.3) (2026-05-23)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.1...@argos-ci/puppeteer@6.0.2) (2026-05-21)

**Note:** Version bump only for package @argos-ci/puppeteer





## [6.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@6.0.0...@argos-ci/puppeteer@6.0.1) (2026-05-20)

**Note:** Version bump only for package @argos-ci/puppeteer





# [6.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.2.5...@argos-ci/puppeteer@6.0.0) (2026-05-11)


### Features

* require Node.js v22+ ([460a431](https://github.com/argos-ci/argos-javascript/commit/460a431ffb003a743bfab8af6e8451da45483bfd))
* support GitHub Actions OIDC authentication ([#296](https://github.com/argos-ci/argos-javascript/issues/296)) ([a8956ce](https://github.com/argos-ci/argos-javascript/commit/a8956ce7a9ff37f3ccbc3440b811083ada675daf))


### BREAKING CHANGES

* Node.js 22+ required





## [5.2.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.2.4...@argos-ci/puppeteer@5.2.5) (2026-05-03)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.2.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.2.3...@argos-ci/puppeteer@5.2.4) (2026-05-02)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.2.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.2.2...@argos-ci/puppeteer@5.2.3) (2026-04-17)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.2.1...@argos-ci/puppeteer@5.2.2) (2026-03-29)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.2.0...@argos-ci/puppeteer@5.2.1) (2026-03-27)

**Note:** Version bump only for package @argos-ci/puppeteer





# [5.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.11...@argos-ci/puppeteer@5.2.0) (2026-03-18)


### Features

* add tags support ([63d21fa](https://github.com/argos-ci/argos-javascript/commit/63d21fa8728cc5131ec1302bd17db939b15e34f5))





## [5.1.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.10...@argos-ci/puppeteer@5.1.11) (2026-02-20)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.9...@argos-ci/puppeteer@5.1.10) (2026-01-31)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.8...@argos-ci/puppeteer@5.1.9) (2026-01-24)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.7...@argos-ci/puppeteer@5.1.8) (2026-01-15)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.6...@argos-ci/puppeteer@5.1.7) (2026-01-13)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.5...@argos-ci/puppeteer@5.1.6) (2025-12-15)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.4...@argos-ci/puppeteer@5.1.5) (2025-12-14)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.3...@argos-ci/puppeteer@5.1.4) (2025-12-14)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.2...@argos-ci/puppeteer@5.1.3) (2025-12-13)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.1...@argos-ci/puppeteer@5.1.2) (2025-11-19)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.1.0...@argos-ci/puppeteer@5.1.1) (2025-11-03)

**Note:** Version bump only for package @argos-ci/puppeteer





# [5.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.14...@argos-ci/puppeteer@5.1.0) (2025-10-30)


### Features

* **storybook:** support Storybook v10 and Vitest 4 ([f988c7e](https://github.com/argos-ci/argos-javascript/commit/f988c7e4ecafb96a4a00be9389e1add505860df8)), closes [#239](https://github.com/argos-ci/argos-javascript/issues/239)





## [5.0.14](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.13...@argos-ci/puppeteer@5.0.14) (2025-10-24)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.13](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.12...@argos-ci/puppeteer@5.0.13) (2025-10-24)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.12](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.11...@argos-ci/puppeteer@5.0.12) (2025-10-05)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.10...@argos-ci/puppeteer@5.0.11) (2025-09-27)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.9...@argos-ci/puppeteer@5.0.10) (2025-09-17)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.8...@argos-ci/puppeteer@5.0.9) (2025-09-11)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.7...@argos-ci/puppeteer@5.0.8) (2025-09-09)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.6...@argos-ci/puppeteer@5.0.7) (2025-08-27)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.5...@argos-ci/puppeteer@5.0.6) (2025-08-26)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.4...@argos-ci/puppeteer@5.0.5) (2025-08-22)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.3...@argos-ci/puppeteer@5.0.4) (2025-08-16)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.2...@argos-ci/puppeteer@5.0.3) (2025-08-13)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.1...@argos-ci/puppeteer@5.0.2) (2025-08-11)

**Note:** Version bump only for package @argos-ci/puppeteer





## [5.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@5.0.0...@argos-ci/puppeteer@5.0.1) (2025-08-07)

**Note:** Version bump only for package @argos-ci/puppeteer





# [5.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.11...@argos-ci/puppeteer@5.0.0) (2025-08-02)


### Features

* require Node.js > 20 ([c894a82](https://github.com/argos-ci/argos-javascript/commit/c894a82c1b51acfced9892b32b31ebbf699282ca))


### BREAKING CHANGES

* Node.js v20 or higher is now required





## [4.0.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.10...@argos-ci/puppeteer@4.0.11) (2025-08-02)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.9...@argos-ci/puppeteer@4.0.10) (2025-08-01)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.8...@argos-ci/puppeteer@4.0.9) (2025-07-30)


### Bug Fixes

* disable loadImageSrcset if not using the viewport option ([0ea7677](https://github.com/argos-ci/argos-javascript/commit/0ea7677419fc3239b355e396e1984746017bef44))





## [4.0.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.7...@argos-ci/puppeteer@4.0.8) (2025-07-23)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.6...@argos-ci/puppeteer@4.0.7) (2025-07-22)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.5...@argos-ci/puppeteer@4.0.6) (2025-07-14)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.4...@argos-ci/puppeteer@4.0.5) (2025-07-05)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.3...@argos-ci/puppeteer@4.0.4) (2025-05-15)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.2...@argos-ci/puppeteer@4.0.3) (2025-04-12)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.1...@argos-ci/puppeteer@4.0.2) (2025-04-01)

**Note:** Version bump only for package @argos-ci/puppeteer





## [4.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@4.0.0...@argos-ci/puppeteer@4.0.1) (2025-03-26)

**Note:** Version bump only for package @argos-ci/puppeteer





# [4.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@3.2.0...@argos-ci/puppeteer@4.0.0) (2025-03-25)


### Features

* allow to disable every stabilization plugin ([60245ab](https://github.com/argos-ci/argos-javascript/commit/60245ab90a22ce2abd309761de6ac14fa5293e2d))


### BREAKING CHANGES

* `options.stabilize` has changed and now accepts any stabilization plugin





# [3.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@3.1.3...@argos-ci/puppeteer@3.2.0) (2025-03-22)


### Features

* split stabilization into plugins ([982e4e0](https://github.com/argos-ci/argos-javascript/commit/982e4e081fa30b83ff80d5d58c1644f4d10bbb8f))





## [3.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@3.1.2...@argos-ci/puppeteer@3.1.3) (2025-03-20)

**Note:** Version bump only for package @argos-ci/puppeteer





## [3.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@3.1.1...@argos-ci/puppeteer@3.1.2) (2025-03-20)


### Bug Fixes

* fix image size restoration ([28d1834](https://github.com/argos-ci/argos-javascript/commit/28d1834a08d9a88c0e1f7b01c61035bbfc190d3e))





## [3.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@3.1.0...@argos-ci/puppeteer@3.1.1) (2025-03-20)

**Note:** Version bump only for package @argos-ci/puppeteer





# [3.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@3.0.1...@argos-ci/puppeteer@3.1.0) (2025-03-20)


### Features

* stabilize image sizes ([1c2ed33](https://github.com/argos-ci/argos-javascript/commit/1c2ed33563f04b142d1895199240d7ad046f9dea))





## [3.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@3.0.0...@argos-ci/puppeteer@3.0.1) (2025-01-18)

**Note:** Version bump only for package @argos-ci/puppeteer





# [3.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.3.4...@argos-ci/puppeteer@3.0.0) (2025-01-18)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.3.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.3.3...@argos-ci/puppeteer@2.3.4) (2025-01-14)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.3.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.3.2...@argos-ci/puppeteer@2.3.3) (2024-12-03)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.3.1...@argos-ci/puppeteer@2.3.2) (2024-12-03)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.3.0...@argos-ci/puppeteer@2.3.1) (2024-11-20)

**Note:** Version bump only for package @argos-ci/puppeteer





# [2.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.13...@argos-ci/puppeteer@2.3.0) (2024-10-27)


### Features

* allow to customization stabilization options ([073c081](https://github.com/argos-ci/argos-javascript/commit/073c081228c6ef8f4bfed84a1caee6b44e6ae642))





## [2.2.13](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.12...@argos-ci/puppeteer@2.2.13) (2024-10-25)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.12](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.11...@argos-ci/puppeteer@2.2.12) (2024-10-21)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.11](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.10...@argos-ci/puppeteer@2.2.11) (2024-10-14)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.10](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.9...@argos-ci/puppeteer@2.2.10) (2024-10-11)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.9](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.8...@argos-ci/puppeteer@2.2.9) (2024-10-08)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.8](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.7...@argos-ci/puppeteer@2.2.8) (2024-09-25)


### Bug Fixes

* wait for viewport resize (puppeteer, playwright) ([#151](https://github.com/argos-ci/argos-javascript/issues/151)) ([a07f529](https://github.com/argos-ci/argos-javascript/commit/a07f5295203a85620110c7a432f872c000442383))





## [2.2.7](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.6...@argos-ci/puppeteer@2.2.7) (2024-09-08)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.6](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.5...@argos-ci/puppeteer@2.2.6) (2024-09-02)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.4...@argos-ci/puppeteer@2.2.5) (2024-09-01)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.3...@argos-ci/puppeteer@2.2.4) (2024-08-31)

**Note:** Version bump only for package @argos-ci/puppeteer





## 2.2.3 (2024-08-29)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.1...@argos-ci/puppeteer@2.2.2) (2024-08-24)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.2.0...@argos-ci/puppeteer@2.2.1) (2024-07-31)

**Note:** Version bump only for package @argos-ci/puppeteer





# [2.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.1.4...@argos-ci/puppeteer@2.2.0) (2024-07-08)


### Features

* allow to specify a threshold to control diff sensitivity ([820bb30](https://github.com/argos-ci/argos-javascript/commit/820bb3090c72607588d2f5c0829aa50f9a947de3))
* support Playwright --repeat-each option ([3a7087f](https://github.com/argos-ci/argos-javascript/commit/3a7087f5ff208e5d8a7e503005352cc0f5210ee7))





## [2.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.1.3...@argos-ci/puppeteer@2.1.4) (2024-06-16)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.1.2...@argos-ci/puppeteer@2.1.3) (2024-06-04)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.1.1...@argos-ci/puppeteer@2.1.2) (2024-05-25)

**Note:** Version bump only for package @argos-ci/puppeteer





## [2.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.1.0...@argos-ci/puppeteer@2.1.1) (2024-05-04)

**Note:** Version bump only for package @argos-ci/puppeteer





# [2.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@2.0.0...@argos-ci/puppeteer@2.1.0) (2024-04-15)


### Features

* **gitlab:** gitlab status updater ([#124](https://github.com/argos-ci/argos-javascript/issues/124)) ([b62e4bb](https://github.com/argos-ci/argos-javascript/commit/b62e4bbe0c3b6cedca5cf1c2f18e510f27b17159))





# [2.0.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.6.4...@argos-ci/puppeteer@2.0.0) (2024-04-05)


### Features

* upgrade dependencies ([dd66e29](https://github.com/argos-ci/argos-javascript/commit/dd66e29986fab384557e9be74ee5c8e8aad72d82))


### BREAKING CHANGES

* Node.js v18 or higher is required.





## [1.6.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.6.3...@argos-ci/puppeteer@1.6.4) (2024-03-15)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.6.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.6.2...@argos-ci/puppeteer@1.6.3) (2024-02-22)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.6.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.6.1...@argos-ci/puppeteer@1.6.2) (2024-02-15)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.6.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.6.0...@argos-ci/puppeteer@1.6.1) (2024-02-03)

**Note:** Version bump only for package @argos-ci/puppeteer





# [1.6.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.5.0...@argos-ci/puppeteer@1.6.0) (2024-02-02)


### Features

* **puppeteer:** add `disableHover` option by default ([d285fb9](https://github.com/argos-ci/argos-javascript/commit/d285fb914665f38683a9149bf65b8ddf4f39595f))





# [1.5.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.4.2...@argos-ci/puppeteer@1.5.0) (2024-01-30)


### Features

* support no node_modules folder ([#109](https://github.com/argos-ci/argos-javascript/issues/109)) ([66aa120](https://github.com/argos-ci/argos-javascript/commit/66aa120b94a8990b3ce549d101ad733ac9bfd929))





## [1.4.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.4.1...@argos-ci/puppeteer@1.4.2) (2024-01-25)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.4.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.4.0...@argos-ci/puppeteer@1.4.1) (2024-01-24)

**Note:** Version bump only for package @argos-ci/puppeteer





# [1.4.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.3.2...@argos-ci/puppeteer@1.4.0) (2024-01-10)


### Features

* **puppeteer:** allow to specify the full path of screenshot ([#103](https://github.com/argos-ci/argos-javascript/issues/103)) ([d118088](https://github.com/argos-ci/argos-javascript/commit/d118088fa7284be516b3f9871036e108ed175801))





## [1.3.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.3.1...@argos-ci/puppeteer@1.3.2) (2024-01-08)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.3.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.3.0...@argos-ci/puppeteer@1.3.1) (2024-01-05)

**Note:** Version bump only for package @argos-ci/puppeteer





# [1.3.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.2.2...@argos-ci/puppeteer@1.3.0) (2023-12-27)


### Features

* **cypress:** simplify setup ([de75af6](https://github.com/argos-ci/argos-javascript/commit/de75af62ba57a7cb9512435dd4c494fbfa42c927))





## [1.2.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.2.1...@argos-ci/puppeteer@1.2.2) (2023-12-21)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.2.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.2.0...@argos-ci/puppeteer@1.2.1) (2023-12-15)

**Note:** Version bump only for package @argos-ci/puppeteer





# [1.2.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.1.5...@argos-ci/puppeteer@1.2.0) (2023-12-13)


### Features

* add argosCSS option to inject custom CSS ([9ab7efd](https://github.com/argos-ci/argos-javascript/commit/9ab7efd9b7573657a92d73010e2d5bbddfced353))
* reset argos changes after screenshot ([23c4a3d](https://github.com/argos-ci/argos-javascript/commit/23c4a3d60c8d3b1d8357847d5589d3765be241a9))


### Performance Improvements

* avoid multiple script injection ([12e0748](https://github.com/argos-ci/argos-javascript/commit/12e074816fe14e24e0ecdfd673b2908e060713ca))





## [1.1.5](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.1.4...@argos-ci/puppeteer@1.1.5) (2023-12-01)


### Bug Fixes

* **puppeteer:** expose types ([63a465e](https://github.com/argos-ci/argos-javascript/commit/63a465e78fb24683f26f1f42ad6da26316b00744))





## [1.1.4](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.1.3...@argos-ci/puppeteer@1.1.4) (2023-12-01)


### Bug Fixes

* **puppeteer:** fix puppeteer missing files ([0556f34](https://github.com/argos-ci/argos-javascript/commit/0556f34a05c98753b206b3a183927471d95c451f))





## [1.1.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.1.2...@argos-ci/puppeteer@1.1.3) (2023-12-01)


### Bug Fixes

* **puppeteer:** fix puppeteer integration ([0ba239b](https://github.com/argos-ci/argos-javascript/commit/0ba239b47a393be923f2f2c330d252b5569a05e9))





## [1.1.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.1.1...@argos-ci/puppeteer@1.1.2) (2023-11-27)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.1.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.1.0...@argos-ci/puppeteer@1.1.1) (2023-11-24)

**Note:** Version bump only for package @argos-ci/puppeteer





# [1.1.0](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.0.3...@argos-ci/puppeteer@1.1.0) (2023-11-17)


### Features

* stabilize sticky & fixed elements in full page ([5f01dd9](https://github.com/argos-ci/argos-javascript/commit/5f01dd962a3a7a010eb2df8340d37e9d720c250b))





## [1.0.3](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.0.2...@argos-ci/puppeteer@1.0.3) (2023-11-09)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.0.2](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.0.1...@argos-ci/puppeteer@1.0.2) (2023-11-07)

**Note:** Version bump only for package @argos-ci/puppeteer





## [1.0.1](https://github.com/argos-ci/argos-javascript/compare/@argos-ci/puppeteer@1.0.0...@argos-ci/puppeteer@1.0.1) (2023-11-03)

**Note:** Version bump only for package @argos-ci/puppeteer





# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [0.0.3](https://github.com/argos-ci/argos-puppeteer/compare/v0.0.2...v0.0.3) (2023-09-21)


### Features

* disable spellcheck in argosScreenshot ([#10](https://github.com/argos-ci/argos-puppeteer/issues/10)) ([f9e19ff](https://github.com/argos-ci/argos-puppeteer/commit/f9e19ff7fd519e221e82a7a6d1f551a0d38d27bc))
* update old doc link ([578b1c4](https://github.com/argos-ci/argos-puppeteer/commit/578b1c41b44a9e9fd98a7f805f17aca2b4879bf7))
* update readme snippet ([74a8f55](https://github.com/argos-ci/argos-puppeteer/commit/74a8f558f1be4aeabd0d6ad89de08b18a00a0f21))

### 0.0.2 (2022-10-23)


### Features

* allow to screenshot one specific element ([6b6d520](https://github.com/argos-ci/argos-puppeteer/commit/6b6d5204ab16b72ac2147bd03d38138fa868c0c1))
* first version ([20cdf99](https://github.com/argos-ci/argos-puppeteer/commit/20cdf99b873f21e0126105399bba7d78901a5941))
* remove component screenshot ([9897312](https://github.com/argos-ci/argos-puppeteer/commit/9897312011fdffbeb417a144dac9f0f3721349ef))
* rename support to index ([bf92737](https://github.com/argos-ci/argos-puppeteer/commit/bf92737396a7a7c1a19eb35867155caef23167da))
* wait for images to be loaded ([ebe1ad0](https://github.com/argos-ci/argos-puppeteer/commit/ebe1ad09062093b71f8a0e756706a1c0906daf64))


### Bug Fixes

* **ci:** update argos command ([84ca5a8](https://github.com/argos-ci/argos-puppeteer/commit/84ca5a81c7d6b59c5408164bdc885eb4414b634a))

### 0.0.1 (2022-09-02)

Initial version
