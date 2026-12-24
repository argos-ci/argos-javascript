import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { writeSnapshotFile } from "./snapshot-file";

describe("writeSnapshotFile", () => {
  let root: string;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "argos-vitest-snapshot-"));
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it("throws when the name is missing", async () => {
    await expect(writeSnapshotFile("", "content", { root })).rejects.toThrow(
      "name",
    );
  });

  it("writes the snapshot content and metadata to disk", async () => {
    const attachments = await writeSnapshotFile("user", "serialized", { root });

    // One snapshot + its metadata attachment.
    expect(attachments).toHaveLength(2);

    const snapshot = attachments.find((a) => a.path.endsWith(".snapshot.txt"));
    expect(snapshot).toBeDefined();
    expect(snapshot!.path).toBe(join(root, "user.snapshot.txt"));
    expect(snapshot!.contentType).toBe("text/plain");
    expect(await readFile(snapshot!.path, "utf-8")).toBe("serialized");

    // The metadata sidecar attributes the snapshot to this SDK and to Vitest.
    const metadataAttachment = attachments.find((a) =>
      a.path.endsWith(".argos.json"),
    );
    expect(metadataAttachment).toBeDefined();
    const metadata = JSON.parse(
      await readFile(metadataAttachment!.path, "utf-8"),
    );
    expect(metadata.sdk.name).toBe("@argos-ci/vitest");
    expect(metadata.automationLibrary.name).toBe("vitest");
  });

  it("uses the extension to control the file type", async () => {
    const attachments = await writeSnapshotFile("data", '{"a":1}', {
      root,
      extension: ".json",
    });
    const snapshot = attachments.find((a) => a.path.endsWith(".snapshot.json"));
    expect(snapshot).toBeDefined();
    expect(snapshot!.contentType).toBe("application/json");
  });

  it("normalizes an extension without a leading dot", async () => {
    const [snapshot] = await writeSnapshotFile("data", "a: 1", {
      root,
      extension: "yml",
    });
    expect(snapshot!.path).toBe(join(root, "data.snapshot.yml"));
  });

  it("accepts an extension with several parts", async () => {
    const [snapshot] = await writeSnapshotFile("data", "{}", {
      root,
      extension: ".api-v1.json",
    });
    expect(snapshot!.path).toBe(join(root, "data.snapshot.api-v1.json"));
  });

  it.each([
    "./../../escaped.txt",
    "/../../escaped.txt",
    ".\\..\\..\\escaped.txt",
    "..",
    "",
  ])("rejects %j, which is not a file extension", async (extension) => {
    const snapshotsRoot = join(root, "snapshots");
    await expect(
      writeSnapshotFile("data", "x", { root: snapshotsRoot, extension }),
    ).rejects.toThrow("Invalid snapshot `extension`");
    // Nothing is written, in the snapshots folder or out of it.
    expect(await readdir(root)).toEqual([]);
  });

  it("records tags and the description in the metadata", async () => {
    const attachments = await writeSnapshotFile("tagged", "x", {
      root,
      tag: ["a", "b"],
      description: "Settings page\nwith the sidebar open",
    });
    const metadataAttachment = attachments.find((a) =>
      a.path.endsWith(".argos.json"),
    )!;
    const metadata = JSON.parse(
      await readFile(metadataAttachment.path, "utf-8"),
    );
    expect(metadata.tags).toEqual(["a", "b"]);
    expect(metadata.description).toBe("Settings page\nwith the sidebar open");
  });

  it("reports a snapshot of a story as a Storybook one", async () => {
    // The temporary directory doubles as the user project, with Storybook
    // installed next to the test file.
    const storybookDir = join(root, "node_modules", "storybook");
    await mkdir(storybookDir, { recursive: true });
    await writeFile(
      join(storybookDir, "package.json"),
      JSON.stringify({ name: "storybook", version: "10.6.1" }),
    );
    const story = {
      id: "components-button--primary",
      tags: ["dev"],
      play: false,
    };

    const attachments = await writeSnapshotFile(
      "story",
      "x",
      { root },
      {
        title: "Primary",
        titlePath: ["Button.test.tsx", "Primary"],
        location: { file: join(root, "Button.test.tsx"), line: 1, column: 1 },
      },
      0,
      { source: "portable-stories", story },
    );

    const metadataAttachment = attachments.find((a) =>
      a.path.endsWith(".argos.json"),
    )!;
    const metadata = JSON.parse(
      await readFile(metadataAttachment.path, "utf-8"),
    );
    expect(metadata.automationLibrary).toEqual({
      name: "storybook",
      version: "10.6.1",
    });
    expect(metadata.story).toEqual(story);
  });

  it("sanitizes the name and creates nested directories", async () => {
    const [snapshot] = await writeSnapshotFile("nested/report:v1", "x", {
      root,
    });
    // The subdirectory is created and the reserved character is sanitized.
    expect(snapshot!.path).toBe(join(root, "nested", "report-v1.snapshot.txt"));
    expect(await readFile(snapshot!.path, "utf-8")).toBe("x");
  });

  it("rejects a name that leads out of the root", async () => {
    const name = join(root, "escaped");
    await expect(
      writeSnapshotFile(name, "x", { root: join(root, "snapshots") }),
    ).rejects.toThrow("is outside of");
  });
});
