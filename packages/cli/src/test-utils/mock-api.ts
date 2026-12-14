import { afterEach, beforeEach, vi } from "vitest";

export type RecordedRequest = {
  method: string;
  url: string;
  headers: Headers;
  body: unknown;
};

export const API_BASE_URL = "https://api.argos.test/v2/";

/**
 * Point a command test at a stubbed API: each test records the requests the
 * command sends, answers them with `respond`, and captures what it prints.
 * `env` clears variables that would otherwise pick a target for the command.
 */
export function mockApi(env: Record<string, string> = {}) {
  const api: {
    requests: RecordedRequest[];
    stdout: string[];
    respond: (request: RecordedRequest) => Response;
  } = {
    requests: [],
    stdout: [],
    respond: () => {
      throw new Error("The test sets no response.");
    },
  };

  beforeEach(() => {
    api.requests = [];
    api.stdout = [];
    vi.stubEnv("ARGOS_API_BASE_URL", API_BASE_URL);
    for (const [name, value] of Object.entries(env)) {
      vi.stubEnv(name, value);
    }
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: Request) => {
        const text = await input.text();
        const request = {
          method: input.method,
          url: input.url,
          headers: input.headers,
          body: text ? JSON.parse(text) : undefined,
        };
        api.requests.push(request);
        return api.respond(request);
      }),
    );
    vi.spyOn(console, "log").mockImplementation((line: unknown) => {
      api.stdout.push(String(line));
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  return api;
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}
