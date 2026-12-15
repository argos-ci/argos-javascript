import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import {
  getTestCaseKey,
  getTestDurations,
  planShards,
  type ShardUnit,
} from "./test-durations";
import { getTestDurationsRequests } from "../mocks/handlers/testReports";
import { server, setupMockServer } from "../mocks/server";
import { stubCi } from "../mocks/ci";

setupMockServer();

describe("getTestCaseKey", () => {
  it("hashes the project, file and title path as Argos does", () => {
    // The SHA-256 of `["chromium","e2e/login.spec.ts",["Login","logs in"]]`.
    expect(
      getTestCaseKey({
        variant: "chromium",
        filePath: "e2e/login.spec.ts",
        titlePath: ["Login", "logs in"],
      }),
    ).toBe("506c8c0f6cae124617c28519cb71eaf0aac0e1970cf6fba64de7b422ea54386a");
  });
});

describe("planShards", () => {
  const unit = (id: string, keys = [id]): ShardUnit => ({ id, keys });
  const ids = (plan: ShardUnit[][] | null) =>
    plan?.map((shard) => shard.map((unit) => unit.id));

  it("gives each unit, longest first, to the shard with the least work", () => {
    const plan = planShards({
      units: [unit("a"), unit("b"), unit("c"), unit("d"), unit("e")],
      durations: { a: 1000, b: 600, c: 500, d: 400, e: 300 },
      total: 2,
    });
    expect(ids(plan)).toEqual([
      ["a", "d"],
      ["b", "c", "e"],
    ]);
  });

  it("sums the tests of a unit, counting an unknown one as the median", () => {
    const plan = planShards({
      // The median of 100, 300 and 500 is 300: `c` costs 500 + 300.
      units: [unit("a"), unit("b"), unit("c", ["c1", "unknown"])],
      durations: { a: 100, b: 300, c1: 500 },
      total: 2,
    });
    expect(ids(plan)).toEqual([["c"], ["b", "a"]]);
  });

  it("plans the same whatever order the units come in", () => {
    const units = ["d", "a", "c", "b", "e"].map((id) => unit(id));
    const durations = { a: 100, b: 100, c: 100, d: 100, e: 100 };
    const plan = ids(planShards({ units, durations, total: 3 }));
    expect(plan).toEqual([["a", "d"], ["b", "e"], ["c"]]);
    expect(
      ids(planShards({ units: [...units].reverse(), durations, total: 3 })),
    ).toEqual(plan);
  });

  it("gives every shard a unit when there are enough, even of no duration", () => {
    const plan = planShards({
      units: [unit("a"), unit("b"), unit("c")],
      durations: { a: 0, b: 0, c: 0 },
      total: 3,
    });
    expect(ids(plan)).toEqual([["a"], ["b"], ["c"]]);
  });

  it("plans nothing when Argos knows none of the keys", () => {
    expect(
      planShards({
        units: [unit("a"), unit("b")],
        durations: { other: 100 },
        total: 2,
      }),
    ).toBeNull();
  });
});

describe("getTestDurations", () => {
  const params = {
    framework: "playwright",
    shard: { index: 2, total: 3 },
    kind: "test" as const,
    apiBaseUrl: "https://api.argos-ci.dev",
    token: "92d832e0d22ab113c8979d73a87a11130eaa24a9",
  };

  beforeEach(() => {
    getTestDurationsRequests.length = 0;
    stubCi();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("asks for the run the shards' test reports go to", async () => {
    vi.stubEnv("ARGOS_PARALLEL_TOTAL", "6");
    await expect(getTestDurations({ ...params, name: "e2e" })).resolves.toEqual(
      { "file-key": 1200 },
    );
    expect(getTestDurationsRequests).toEqual([
      expect.objectContaining({
        name: "e2e",
        framework: "playwright",
        commit: "f16f980bd17cccfa93a1ae7766727e67950773d0",
        branch: "main",
        ciProvider: "buildkite",
        // Numbered as test reports number it.
        parallel: { nonce: "build-1", total: 6 },
        kind: "test",
      }),
    ]);
  });

  it("resolves null when Argos serves no durations", async () => {
    server.use(
      http.post("https://api.argos-ci.dev/test-runs/durations", () =>
        HttpResponse.json({ durations: null }),
      ),
    );
    await expect(getTestDurations(params)).resolves.toBeNull();
  });

  it("throws without a nonce the shards share", async () => {
    vi.stubEnv("BUILDKITE", "");
    vi.stubEnv("ARGOS_COMMIT", "f16f980bd17cccfa93a1ae7766727e67950773d0");
    vi.stubEnv("ARGOS_BRANCH", "main");
    await expect(getTestDurations(params)).rejects.toThrow(
      "Missing Argos parallel nonce.",
    );
    expect(getTestDurationsRequests).toEqual([]);
  });
});
