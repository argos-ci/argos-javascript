import { afterEach, describe, it, expect } from "vitest";

import { readConfig, type Config } from "./config";

describe("#readConfig", () => {
  it("gets config", async () => {
    const config = await readConfig({
      branch: "main",
      commit: "f16f980bd17cccfa93a1ae7766727e67950773d0",
    });
    expect(config.commit).toBe("f16f980bd17cccfa93a1ae7766727e67950773d0");
  });

  it("accepts the 64-character commit of a SHA-256 repository", async () => {
    const commit =
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
    const config = await readConfig({ branch: "main", commit });
    expect(config.commit).toBe(commit);
  });

  it("throws with invalid commit", async () => {
    await expect(() =>
      readConfig({ branch: "main", commit: "xx" }),
    ).rejects.toThrow("commit: Invalid commit");
  });

  it("throws with invalid token", async () => {
    await expect(() =>
      readConfig({
        branch: "main",
        commit: "f16f980bd17cccfa93a1ae7766727e67950773d0",
        token: "invalid",
      }),
    ).rejects.toThrow(
      "token: must be a project token or a personal access token (40 characters)",
    );
  });

  const readDummyConfig = (config?: Partial<Config>) =>
    readConfig({
      branch: "main",
      commit: "f16f980bd17cccfa93a1ae7766727e67950773d0",
      ...config,
    });

  it("validates parallelTotal", async () => {
    process.env.ARGOS_PARALLEL_TOTAL = "";
    expect((await readDummyConfig()).parallelTotal).toBe(null);

    process.env.ARGOS_PARALLEL_TOTAL = "3";
    expect((await readDummyConfig()).parallelTotal).toBe(3);

    process.env.ARGOS_PARALLEL_TOTAL = "3.2";
    await expect(readDummyConfig()).rejects.toThrow(
      "parallelTotal: must be an integer: value was 3.2",
    );

    process.env.ARGOS_PARALLEL_TOTAL = "1";
    expect((await readDummyConfig()).parallelTotal).toBe(1);

    process.env.ARGOS_PARALLEL_TOTAL = "-1";
    expect((await readDummyConfig()).parallelTotal).toBe(-1);

    process.env.ARGOS_PARALLEL_TOTAL = "-2";
    await expect(readDummyConfig()).rejects.toThrow(
      "parallelTotal: must be at least -1: value was -2",
    );

    delete process.env.ARGOS_PARALLEL_TOTAL;
    await expect(readDummyConfig({ parallelTotal: -3 })).rejects.toThrow(
      "parallelTotal: must be at least -1: value was -3",
    );
  });

  it("validates parallIndex", async () => {
    process.env.ARGOS_PARALLEL_INDEX = "";
    expect((await readDummyConfig()).parallelIndex).toBe(null);

    process.env.ARGOS_PARALLEL_INDEX = "3";
    expect((await readDummyConfig()).parallelIndex).toBe(3);

    process.env.ARGOS_PARALLEL_INDEX = "3.2";
    await expect(readDummyConfig()).rejects.toThrow(
      "parallelIndex: must be an integer: value was 3.2",
    );

    process.env.ARGOS_PARALLEL_INDEX = "1";
    expect((await readDummyConfig()).parallelIndex).toBe(1);

    process.env.ARGOS_PARALLEL_INDEX = "0";
    await expect(readDummyConfig()).rejects.toThrow(
      "parallelIndex: must be at least 1",
    );

    delete process.env.ARGOS_PARALLEL_INDEX;
    await expect(readDummyConfig({ parallelIndex: -1 })).rejects.toThrow(
      "parallelIndex: must be at least 1: value was -1",
    );
  });

  it("token passed as argument is takes priority over env variable", async () => {
    process.env.ARGOS_TOKEN = "env-token-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";
    const config = await readDummyConfig({
      token: "arg-token-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    });
    expect(config.token).toBe("arg-token-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx");
  });

  it("reads subset from env", async () => {
    process.env.ARGOS_SUBSET = "true";
    expect((await readDummyConfig()).subset).toBe(true);
    delete process.env.ARGOS_SUBSET;
  });

  it("subset passed as argument is takes priority over env variable", async () => {
    process.env.ARGOS_SUBSET = "false";
    const config = await readDummyConfig({ subset: true });
    expect(config.subset).toBe(true);
    delete process.env.ARGOS_SUBSET;
  });

  it("treats an empty ARGOS_SUBSET as false", async () => {
    process.env.ARGOS_SUBSET = "";
    expect((await readDummyConfig()).subset).toBe(false);
    delete process.env.ARGOS_SUBSET;
  });

  it("reads parallel from env", async () => {
    process.env.ARGOS_PARALLEL = "true";
    expect((await readDummyConfig()).parallel).toBe(true);
    delete process.env.ARGOS_PARALLEL;
  });

  it("treats an empty ARGOS_PARALLEL as false", async () => {
    process.env.ARGOS_PARALLEL = "";
    expect((await readDummyConfig()).parallel).toBe(false);
    delete process.env.ARGOS_PARALLEL;
  });

  describe("diff", () => {
    afterEach(() => {
      delete process.env.ARGOS_DIFF;
    });

    it("defaults to null, leaving it to the project", async () => {
      expect((await readDummyConfig()).diff).toBe(null);
    });

    it("reads a preset from env", async () => {
      process.env.ARGOS_DIFF = "relaxed";
      expect((await readDummyConfig()).diff).toBe("relaxed");
    });

    it("reads custom detectors as JSON from env", async () => {
      process.env.ARGOS_DIFF =
        '{"detectors":[{"colorThreshold":0.1,"minDiffArea":"min(10px, 0.01%)"}],"antialiasing":"off"}';
      expect((await readDummyConfig()).diff).toEqual({
        detectors: [{ colorThreshold: 0.1, minDiffArea: "min(10px, 0.01%)" }],
        antialiasing: "off",
      });
    });

    it("gives priority to the option over env", async () => {
      process.env.ARGOS_DIFF = "relaxed";
      const config = await readDummyConfig({
        diff: { detectors: [{ colorThreshold: 0, minDiffArea: "1px" }] },
      });
      expect(config.diff).toEqual({
        detectors: [{ colorThreshold: 0, minDiffArea: "1px" }],
      });
    });

    it("rejects an unknown preset", async () => {
      process.env.ARGOS_DIFF = "loose";
      await expect(readDummyConfig()).rejects.toThrow(
        'Invalid diff: "loose" is not a preset.',
      );
    });

    it("rejects invalid JSON", async () => {
      process.env.ARGOS_DIFF = '{"detectors":';
      await expect(readDummyConfig()).rejects.toThrow(
        "Invalid diff: custom settings must be valid JSON.",
      );
    });

    it("rejects invalid custom detectors", async () => {
      await expect(
        readDummyConfig({
          diff: { detectors: [{ colorThreshold: 2, minDiffArea: "1px" }] },
        }),
      ).rejects.toThrow(
        "diff: Invalid diff: detectors[0].colorThreshold must be a number between 0 and 1.",
      );
    });
  });

  it("reads merge queue pr numbers from env", async () => {
    process.env.ARGOS_MERGE_QUEUE_PRS = "101,102";
    const config = await readDummyConfig();
    expect(config.mergeQueuePrNumbers).toEqual([101, 102]);
    delete process.env.ARGOS_MERGE_QUEUE_PRS;
  });

  it("merge queue pr numbers passed as argument is takes priority over env variable", async () => {
    process.env.ARGOS_MERGE_QUEUE_PRS = "101";
    const config = await readDummyConfig({ mergeQueuePrNumbers: [202, 203] });
    expect(config.mergeQueuePrNumbers).toEqual([202, 203]);
    delete process.env.ARGOS_MERGE_QUEUE_PRS;
  });
});
