import { Option, type Command } from "commander";
import { unwrap } from "../../lib/api";
import { formatDeployments } from "../../lib/format";
import { fetchPages } from "../../lib/pagination";
import {
  jsonOption,
  limitOption,
  managedProjectPathOption,
  toLimit,
  tokenOption,
  type LimitOption,
} from "../../options";
import { runProjectAction, type ProjectCommandOptions } from "./_run";

const ENVIRONMENTS = ["preview", "production"] as const;
const STATUSES = ["pending", "ready", "error"] as const;
const EXTERNAL_CHOICES = ["true", "false"] as const;

type DeploymentsOptions = {
  environment?: (typeof ENVIRONMENTS)[number];
  status?: (typeof STATUSES)[number];
  external?: (typeof EXTERNAL_CHOICES)[number];
  branch?: string;
  commit?: string;
};

export function registerProjectDeployments(project: Command) {
  project
    .command("deployments")
    .description("List a project's deployments, most recent first")
    .addOption(
      new Option(
        "--environment <environment>",
        "Restrict to one environment. Use production to see what is live right now",
      ).choices(ENVIRONMENTS),
    )
    .addOption(
      new Option("--status <status>", "Restrict to one status").choices(
        STATUSES,
      ),
    )
    .addOption(
      new Option(
        "--external <value>",
        "Restrict to the deployments hosted outside Argos, or to the ones Argos hosts",
      ).choices(EXTERNAL_CHOICES),
    )
    .addOption(new Option("--branch <branch>", "Restrict to one branch"))
    .addOption(
      new Option("--commit <sha>", "Restrict to one commit, by its full SHA"),
    )
    .addOption(limitOption)
    .addOption(managedProjectPathOption)
    .addOption(tokenOption)
    .addOption(jsonOption)
    .action(
      (options: ProjectCommandOptions & LimitOption & DeploymentsOptions) =>
        runProjectAction({
          options,
          auth: "project",
          handler: ({ client, owner, project: name }) =>
            fetchPages(toLimit(options.limit), async (pagination) =>
              unwrap(
                await client.GET("/projects/{owner}/{project}/deployments", {
                  params: {
                    path: { owner, project: name },
                    query: {
                      ...pagination,
                      environment: options.environment,
                      status: options.status,
                      external: options.external,
                      branch: options.branch,
                      commitSha: options.commit,
                    },
                  },
                }),
              ),
            ),
          format: formatDeployments,
        }),
    );
}
