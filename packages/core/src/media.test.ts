import fs, { existsSync } from "node:fs";
import { copyFile, mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { crc32 } from "node:zlib";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMediaRequests } from "../mocks/handlers/createMedia";
import { setupMockServer } from "../mocks/server";
import { uploadMedia } from "./media";

setupMockServer();

const FIXTURES = join(__dirname, "../../../__fixtures__/screenshots");
// Media-only fixtures live inside this package rather than in the repo's shared
// `__fixtures__`: the CLI's e2e uploads that whole directory to Argos as a visual
// test, so a fixture added there turns into a snapshot nobody wants to review.
const MEDIA_FIXTURES = join(__dirname, "../__fixtures__");
const IMAGE = join(FIXTURES, "penelope.jpg");
const PNG = join(FIXTURES, "penelope.png");

const baseParams = {
  apiBaseUrl: "https://api.argos-ci.dev",
  token: "92d832e0d22ab113c8979d73a87a11130eaa24a9",
};

/** Copy the PNG fixture under each name, for the cases about naming. */
async function stageFiles(names: string[]): Promise<string[]> {
  const dir = await mkdtemp(join(tmpdir(), "argos-media-"));
  const paths = names.map((name) => join(dir, name));
  await Promise.all(paths.map((path) => copyFile(PNG, path)));
  return paths;
}

/**
 * A PNG that claims to be `width` x `height` with no pixels behind it: what an
 * absurdly long full page capture looks like from its header.
 */
function pngClaiming(width: number, height: number): Buffer {
  const chunk = (kind: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(kind, "ascii"), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const checksum = Buffer.alloc(4);
    checksum.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, checksum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  // 8-bit RGBA, deflate, adaptive filtering, not interlaced.
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk(
      "IDAT",
      Buffer.from([0x78, 0x9c, 0x03, 0x00, 0x00, 0x00, 0x00, 0x01]),
    ),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

describe("#uploadMedia", () => {
  beforeEach(() => {
    createMediaRequests.length = 0;
  });

  it("uploads a file and returns its share URL and Markdown", async () => {
    const [media] = await uploadMedia({ ...baseParams, files: [IMAGE] });

    expect(media).toMatchObject({
      name: "penelope.jpg",
      url: "https://app.argos-ci.dev/m/share-token",
      markdown: "![penelope.jpg](https://app.argos-ci.dev/m/share-token)",
    });
  });

  it("sends the file's real size and hash so the key is content-addressed", async () => {
    await uploadMedia({ ...baseParams, files: [IMAGE] });

    const [request] = createMediaRequests;
    expect(request?.size).toBeGreaterThan(0);
    expect(request?.hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("converts an image to WebP, and declares the bytes it actually sends", async () => {
    await uploadMedia({ ...baseParams, files: [PNG] });

    const [request] = createMediaRequests;
    expect(request?.contentType).toBe("image/webp");
    // The name keeps the caller's extension: it is the media's identity, and it
    // must not move because Argos changed how it compresses.
    expect(request?.name).toBe("penelope.png");
    // Cheap proof it is the converted file and not the original 252 KB PNG.
    expect(request?.size).toBeLessThan(100_000);
  });

  it("uploads the file untouched with compress disabled", async () => {
    await uploadMedia({ ...baseParams, files: [PNG], compress: false });

    expect(createMediaRequests[0]?.contentType).toBe("image/png");
  });

  it("keeps an animated PNG whole rather than uploading one frame of it", async () => {
    await uploadMedia({
      ...baseParams,
      files: [join(MEDIA_FIXTURES, "animated.png")],
    });

    // Converting reads the first frame only, so an animation would arrive as a
    // still image of something the caller recorded because it moves.
    expect(createMediaRequests[0]?.contentType).toBe("image/png");
  });

  it("uploads the original when the image cannot be converted", async () => {
    // Compression is an optimization: a file Argos would have accepted as-is must
    // not be turned into a failed upload because sharp declined to read it.
    const [broken] = await stageFiles(["broken.png"]);
    await writeFile(broken!, "this is not a PNG");

    await uploadMedia({ ...baseParams, files: [broken!] });

    expect(createMediaRequests[0]?.contentType).toBe("image/png");
  });

  it("leaves no temporary files behind", async () => {
    const before = await readdir(tmpdir());

    await uploadMedia({ ...baseParams, files: [PNG] });

    const after = await readdir(tmpdir());
    const added = after.filter(
      (entry) => !before.includes(entry) && entry.startsWith("argos-media-"),
    );
    expect(added).toEqual([]);
  });

  it("has deleted its temporary file by the time it resolves", async () => {
    // Slow the delete down so it cannot win a race against the assertion. The
    // file has to be gone when the upload settles: a CLI that exits right after
    // drops a delete still in flight, and the file stays on disk.
    const realUnlink = fs.unlink;
    const unlinked: string[] = [];
    const unlinkSpy = vi.spyOn(fs, "unlink").mockImplementation(((
      path: fs.PathLike,
      callback: fs.NoParamCallback,
    ) => {
      unlinked.push(String(path));
      setTimeout(() => realUnlink(path, callback), 50);
    }) as typeof fs.unlink);

    try {
      await uploadMedia({ ...baseParams, files: [PNG] });
    } finally {
      unlinkSpy.mockRestore();
    }

    const temporary = unlinked.filter((path) =>
      basename(path).startsWith("argos-media-"),
    );
    expect(temporary).toHaveLength(1);
    expect(existsSync(temporary[0]!)).toBe(false);
  });

  it("refuses a batch with an unreadable file before uploading any of it", async () => {
    await expect(
      uploadMedia({ ...baseParams, files: [PNG, join(FIXTURES, "typo.png")] }),
    ).rejects.toThrow(/Cannot read file: .*typo\.png/);

    // The whole point: the readable file before it must not already be created,
    // billed and finalized when the batch dies.
    expect(createMediaRequests).toHaveLength(0);
  });

  it("refuses a batch with an image Argos cannot serve before uploading any of it", async () => {
    // Past sharp's own 268 MP limit too, which must not hide the size.
    const dir = await mkdtemp(join(tmpdir(), "argos-media-"));
    const huge = join(dir, "full-page.png");
    await writeFile(huge, pngClaiming(1_440, 200_000));

    await expect(
      uploadMedia({ ...baseParams, files: [PNG, huge], compress: false }),
    ).rejects.toThrow(
      /full-page\.png is 1440x200000, over the 100 million pixel limit/,
    );

    expect(createMediaRequests).toHaveLength(0);
  });

  it("lifts a before/after suffix off the file name, so a pair shares one", async () => {
    const [before, after] = await stageFiles([
      "checkout-before.png",
      "checkout-after.png",
    ]);

    await uploadMedia({ ...baseParams, files: [before!, after!] });

    expect(
      createMediaRequests.map((request) => [request.name, request.state]),
    ).toEqual([
      ["checkout.png", "before"],
      ["checkout.png", "after"],
    ]);
  });

  it("lets an explicit state replace the one in the name", async () => {
    const [before] = await stageFiles(["checkout-before.png"]);

    await uploadMedia({ ...baseParams, files: [before!], state: "after" });

    // The suffix still comes off the name — it was never part of it.
    expect(createMediaRequests[0]).toMatchObject({
      name: "checkout.png",
      state: "after",
    });
  });

  it("sends the pull request, branch and description it was given", async () => {
    await uploadMedia({
      ...baseParams,
      files: [IMAGE],
      branch: "feat/checkout",
      prNumber: 1234,
      description: "Checkout after the fix.",
    });

    expect(createMediaRequests[0]).toMatchObject({
      branch: "feat/checkout",
      prNumber: 1234,
      description: "Checkout after the fix.",
    });
  });

  it("rejects a file type Argos does not accept, before uploading anything", async () => {
    await expect(
      uploadMedia({
        ...baseParams,
        files: [join(FIXTURES, "aria.snapshot.yml")],
      }),
    ).rejects.toThrow(/Unsupported file type/);

    expect(createMediaRequests).toHaveLength(0);
  });

  it("refuses a batch where one file would replace another", async () => {
    // Both resolve to `penelope.jpg` as the after, so the second upload would
    // become a new version of the first and only one would survive.
    await expect(
      uploadMedia({ ...baseParams, files: [IMAGE, IMAGE], state: "after" }),
    ).rejects.toThrow(/would both upload as "penelope.jpg" \(after\)/);

    expect(createMediaRequests).toHaveLength(0);
  });

  it("rejects an empty file list", async () => {
    await expect(uploadMedia({ ...baseParams, files: [] })).rejects.toThrow(
      /No files to upload/,
    );
  });
});
