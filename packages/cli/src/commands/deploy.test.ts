import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CliError } from "../lib/cli-error";
import { getDeploySource, getStorybookMcpNotice } from "./deploy";

describe("getDeploySource", () => {
  it("deploys a directory on Argos", () => {
    expect(getDeploySource("storybook-static", undefined)).toEqual({
      root: resolve("storybook-static"),
    });
  });

  it("reports a deployment hosted elsewhere", () => {
    expect(
      getDeploySource(undefined, "https://web-git-feature.vercel.app"),
    ).toEqual({ url: "https://web-git-feature.vercel.app" });
  });

  it("accepts an http URL", () => {
    expect(getDeploySource(undefined, "http://preview.internal")).toEqual({
      url: "http://preview.internal",
    });
  });

  it("refuses a directory and --url together", () => {
    expect(() =>
      getDeploySource("storybook-static", "https://web.vercel.app"),
    ).toThrow(
      new CliError(
        "Pass a directory or --url, not both. A directory deploys a static build on Argos; --url reports a deployment hosted elsewhere.",
      ),
    );
  });

  it("asks for a directory or --url when both are missing", () => {
    expect(() => getDeploySource(undefined, undefined)).toThrow(
      new CliError(
        "Missing directory or --url. Pass a directory to deploy a static build on Argos, or --url to report a deployment hosted elsewhere.",
      ),
    );
  });

  it.each(["web-git-feature.vercel.app", "ftp://files.example.com", ""])(
    "refuses %j as a URL",
    (url) => {
      expect(() => getDeploySource(undefined, url)).toThrow(
        new CliError(
          `Invalid --url value: "${url}". Use the full URL of the deployment, starting with https:// or http://.`,
        ),
      );
    },
  );
});

describe("getStorybookMcpNotice", () => {
  const url = "https://design-system-main-acme.argos-ci.live/mcp";

  it.each([
    {
      name: "prints the MCP URL Argos serves",
      input: {
        storybookMcpUrl: url,
        isStorybookBuild: true,
        hasComponentsManifest: true,
      },
      expected: `Storybook MCP: ${url}`,
    },
    {
      name: "suggests the manifest for a Storybook build without one",
      input: {
        storybookMcpUrl: null,
        isStorybookBuild: true,
        hasComponentsManifest: false,
      },
      expected:
        "Turn on `features.componentsManifest` in your Storybook config (10.3 or later) to give coding agents your components through the Storybook MCP: https://argos-ci.com/docs/agents/storybook-mcp",
    },
    {
      name: "says nothing for another site",
      input: {
        storybookMcpUrl: null,
        isStorybookBuild: false,
        hasComponentsManifest: false,
      },
      expected: null,
    },
    {
      name: "says nothing when Argos returns no URL for a manifest",
      input: {
        storybookMcpUrl: undefined,
        isStorybookBuild: true,
        hasComponentsManifest: true,
      },
      expected: null,
    },
  ])("$name", ({ input, expected }) => {
    expect(getStorybookMcpNotice(input)).toBe(expected);
  });
});
