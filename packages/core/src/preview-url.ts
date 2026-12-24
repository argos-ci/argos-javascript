import { warnOnce } from "./util/warn-once";

/**
 * Builds the URL of the page a screenshot was taken on, as it is served by a
 * preview deployment. Either a base URL that replaces the origin, or a function
 * that rewrites the whole URL.
 */
export type PreviewUrlFormatter =
  | {
      baseUrl: string;
    }
  | ((url: string) => string);

const DEPLOYMENTS_DOCS_URL = "https://argos-ci.com/docs/learn/deployments";

const REPORT_DEPLOYMENT_HINT = `Report the deployment to Argos instead with "argos deploy --url <url>", and Argos links each screenshot to the same page on it. Learn more: ${DEPLOYMENTS_DOCS_URL}`;

const DEPRECATION_WARNINGS = {
  env: `[Argos] ARGOS_PREVIEW_BASE_URL is deprecated. ${REPORT_DEPLOYMENT_HINT}`,
  option: `[Argos] The "previewUrl" option is deprecated. ${REPORT_DEPLOYMENT_HINT}`,
} as const;

/**
 * Resolve the preview URL formatter from the `previewUrl` option, then from
 * `ARGOS_PREVIEW_BASE_URL`, warning once per process about each one in use:
 * both are deprecated in favour of reporting a deployment.
 */
export function getPreviewUrlFormatter(input: {
  /** The `previewUrl` upload option. */
  option: PreviewUrlFormatter | undefined;
  /** The value of `ARGOS_PREVIEW_BASE_URL`. */
  baseUrl: string | null;
}): PreviewUrlFormatter | null {
  if (input.option) {
    warnOnce(DEPRECATION_WARNINGS.option);
  }
  if (input.baseUrl) {
    warnOnce(DEPRECATION_WARNINGS.env);
  }
  if (input.option) {
    return input.option;
  }
  if (input.baseUrl) {
    return { baseUrl: input.baseUrl };
  }
  return null;
}

/**
 * Format the preview URL of a screenshot taken on `url`.
 */
export function formatPreviewUrl(
  url: string,
  formatter: PreviewUrlFormatter,
): string {
  if (typeof formatter === "function") {
    return formatter(url);
  }
  const { pathname, search, hash } = new URL(url);
  // Set each part on the base URL rather than resolving them against it: a
  // pathname like `//example.com` would resolve to another origin.
  const previewUrl = new URL("/", formatter.baseUrl);
  previewUrl.pathname = pathname;
  previewUrl.search = search;
  previewUrl.hash = hash;
  return previewUrl.href;
}
