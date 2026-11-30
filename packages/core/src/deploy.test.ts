import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { deploy } from "./deploy";
import { server, setupMockServer } from "../mocks/server";

setupMockServer();

const apiBaseUrl = "https://api.argos-ci.dev";
const commit = "f16f980bd17cccfa93a1ae7766727e67950773d0";
const prHeadCommit = "0f9b1d6ec5e7a1b2c3d4e5f60718293a4b5c6d7e";

/**
 * Answers the deployment requests and collects the bodies `deploy` sends to
 * create one.
 */
function captureDeploymentBodies() {
  const bodies: unknown[] = [];
  server.use(
    http.post(`${apiBaseUrl}/deployments`, async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json(
        { deploymentId: "42", uploadFiles: [] },
        { status: 201 },
      );
    }),
    http.post(`${apiBaseUrl}/deployments/42/finalize`, () =>
      HttpResponse.json({ id: "42", status: "ready" }),
    ),
  );
  return bodies;
}

const fixtureRoot = join(__dirname, "../../../__fixtures__/deploy");

function deployFixture() {
  return deploy({
    root: fixtureRoot,
    apiBaseUrl,
    commit,
    branch: "feature",
    token: "92d832e0d22ab113c8979d73a87a11130eaa24a9",
  });
}

describe("#deploy", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sends the head commit of the pull request", async () => {
    vi.stubEnv("ARGOS_PR_NUMBER", "12");
    vi.stubEnv("ARGOS_PR_HEAD_COMMIT", prHeadCommit);
    const bodies = captureDeploymentBodies();

    await deployFixture();

    expect(bodies).toEqual([
      expect.objectContaining({ commit, prNumber: 12, prHeadCommit }),
    ]);
  });

  it("leaves the head commit out in a merge queue", async () => {
    vi.stubEnv("ARGOS_PR_NUMBER", "12");
    vi.stubEnv("ARGOS_PR_HEAD_COMMIT", prHeadCommit);
    vi.stubEnv("ARGOS_MERGE_QUEUE_PRS", "12");
    const bodies = captureDeploymentBodies();

    await deployFixture();

    expect(bodies).toEqual([
      expect.objectContaining({ commit, prHeadCommit: null }),
    ]);
  });

  it("names the project when it is set", async () => {
    vi.stubEnv("ARGOS_PROJECT", "acme/web");
    const bodies = captureDeploymentBodies();

    await deployFixture();

    expect(bodies).toEqual([
      expect.objectContaining({ project: "acme/web", commit }),
    ]);
  });

  it("uploads each file with its presigned POST", async () => {
    const fields = {
      key: "content/f00d",
      "x-amz-checksum-sha256": "8A0=",
    };
    const posted: Record<string, unknown>[] = [];
    server.use(
      http.post(`${apiBaseUrl}/deployments`, () =>
        HttpResponse.json(
          {
            deploymentId: "42",
            uploadFiles: [
              {
                path: "index.html",
                hash: "f00d",
                postUrl: "https://api.s3.dev/deployments",
                fields,
                uploadUrl: "https://api.s3.dev/legacy",
              },
            ],
          },
          { status: 201 },
        ),
      ),
      http.post("https://api.s3.dev/deployments", async ({ request }) => {
        posted.push(Object.fromEntries(await request.formData()));
        return new Response(null, { status: 204 });
      }),
      http.post(`${apiBaseUrl}/deployments/42/finalize`, () =>
        HttpResponse.json({ id: "42", status: "ready" }),
      ),
    );

    await deployFixture();

    expect(posted).toEqual([{ ...fields, file: expect.any(File) }]);
    const file = posted[0]?.file;
    expect(file instanceof File && (await file.text())).toBe(
      await readFile(join(fixtureRoot, "index.html"), "utf8"),
    );
  });

  it("sends no project when it is not set", async () => {
    vi.stubEnv("ARGOS_PROJECT", "");
    const bodies = captureDeploymentBodies();

    await deployFixture();

    expect(bodies).toHaveLength(1);
    expect(bodies[0]).not.toHaveProperty("project");
  });

  describe("with a url", () => {
    const url = "https://web-git-feature.vercel.app";
    const deployment = {
      id: "43",
      status: "ready",
      environment: "preview",
      branch: "feature",
      commitSha: commit,
      url: `${url}/`,
      createdAt: "2026-11-16T12:00:00.000Z",
    };

    /**
     * Answers the requests `deploy` makes to report a deployment hosted
     * elsewhere, and collects them.
     */
    function captureReportRequests() {
      const received = { bodies: [] as unknown[], finalized: false };
      server.use(
        http.post(`${apiBaseUrl}/deployments`, async ({ request }) => {
          received.bodies.push(await request.json());
          return HttpResponse.json(
            { deploymentId: "43", uploadFiles: [] },
            { status: 201 },
          );
        }),
        http.get(`${apiBaseUrl}/deployments/43`, () =>
          HttpResponse.json(deployment),
        ),
        http.post(`${apiBaseUrl}/deployments/43/finalize`, () => {
          received.finalized = true;
          return HttpResponse.json(deployment);
        }),
      );
      return received;
    }

    it("reports the deployment without files and returns it", async () => {
      const received = captureReportRequests();

      const result = await deploy({
        url,
        apiBaseUrl,
        commit,
        branch: "feature",
        token: "92d832e0d22ab113c8979d73a87a11130eaa24a9",
      });

      expect(received.bodies).toEqual([
        expect.objectContaining({ commit, branch: "feature", url }),
      ]);
      expect(received.bodies[0]).not.toHaveProperty("files");
      expect(received.finalized).toBe(false);
      expect(result).toEqual(deployment);
    });

    it("sends the pull request and the environment", async () => {
      vi.stubEnv("ARGOS_PR_NUMBER", "12");
      vi.stubEnv("ARGOS_PR_HEAD_COMMIT", prHeadCommit);
      const received = captureReportRequests();

      await deploy({
        url,
        environment: "production",
        apiBaseUrl,
        commit,
        branch: "feature",
        token: "92d832e0d22ab113c8979d73a87a11130eaa24a9",
      });

      expect(received.bodies).toEqual([
        expect.objectContaining({
          url,
          prNumber: 12,
          prHeadCommit,
          environment: "production",
        }),
      ]);
    });

    it("refuses a root and a url together", async () => {
      const received = captureReportRequests();

      await expect(
        deploy({
          url,
          root: join(__dirname, "../../../__fixtures__/deploy"),
          apiBaseUrl,
          commit,
          branch: "feature",
          token: "92d832e0d22ab113c8979d73a87a11130eaa24a9",
        } as unknown as Parameters<typeof deploy>[0]),
      ).rejects.toThrow("`root` and `url` can't be used together.");
      expect(received.bodies).toEqual([]);
    });
  });
});
