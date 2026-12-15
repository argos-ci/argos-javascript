import { describe, expect, it } from "vitest";
import type { Config } from "./config";
import { getBuildParallel, getSharedParallel } from "./test-run";

function config(
  overrides: Partial<
    Pick<Config, "parallelNonce" | "parallelIndex" | "parallelTotal">
  > = {},
): Config {
  return {
    parallelNonce: "nonce",
    parallelIndex: null,
    parallelTotal: null,
    ...overrides,
  } as Config;
}

const shard = { index: 2, total: 3 };

describe("getBuildParallel", () => {
  it("numbers the shard as the runner does", () => {
    expect(getBuildParallel(config(), shard, "Vitest")).toEqual({
      nonce: "nonce",
      index: 2,
      total: 3,
    });
  });

  it("lets ARGOS_PARALLEL_INDEX and TOTAL number it, a total left to the build included", () => {
    expect(
      getBuildParallel(
        config({ parallelIndex: 5, parallelTotal: -1 }),
        shard,
        "Vitest",
      ),
    ).toEqual({ nonce: "nonce", index: 5, total: -1 });
  });

  it.each([null, { index: 1, total: 1 }])(
    "has nothing to share for %j",
    (shard) => {
      expect(getBuildParallel(config(), shard, "Vitest")).toBeNull();
    },
  );

  it("throws without a nonce", () => {
    expect(() =>
      getBuildParallel(config({ parallelNonce: null }), shard, "Vitest"),
    ).toThrow("Vitest shard mode detected.");
  });
});

describe("getSharedParallel", () => {
  it("numbers the shard as builds do", () => {
    expect(
      getSharedParallel(config({ parallelIndex: 5, parallelTotal: 8 }), shard),
    ).toEqual({ nonce: "nonce", index: 5, total: 8 });
  });

  it("counts the runner's shards for a total left to the build", () => {
    expect(getSharedParallel(config({ parallelTotal: -1 }), shard)).toEqual({
      nonce: "nonce",
      index: 2,
      total: 3,
    });
  });

  it.each([
    { reason: "one shard", config: config({ parallelTotal: 1 }) },
    { reason: "no nonce", config: config({ parallelNonce: null }) },
  ])("has nothing to share with $reason", ({ config }) => {
    expect(getSharedParallel(config, shard)).toBeNull();
  });
});
