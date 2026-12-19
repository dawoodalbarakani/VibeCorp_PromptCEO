import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { getAgent, listAgents } from "./agents.js";

const SERVER_DIRECTORY = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIRECTORY = path.resolve(SERVER_DIRECTORY, "..", "public");
const RESOURCE_URI = "ui://vibecorp/agents/v1.html";

const agentSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
});

export async function createMcpServer(): Promise<McpServer> {
  const server = new McpServer({
    name: "vibecorp-promptceo",
    version: "0.1.0",
  });

  registerAppResource(
    server,
    "VibeCorp agents dashboard",
    RESOURCE_URI,
    { mimeType: RESOURCE_MIME_TYPE },
    async () => {
      const html = await readFile(
        path.join(PUBLIC_DIRECTORY, "agents-widget.html"),
        "utf8",
      );
      return {
        contents: [
          {
            uri: RESOURCE_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: html,
          },
        ],
      };
    },
  );

  registerAppTool(
    server,
    "vibecorp_list_agents",
    {
      title: "List VibeCorp agents",
      description:
        "Lists the specialist agents included in the VibeCorp PromptCEO framework. Read-only; returns the agent roster and short descriptions.",
      inputSchema: z.object({}),
      outputSchema: z.object({ agents: z.array(agentSummarySchema) }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
      _meta: { ui: { resourceUri: RESOURCE_URI } },
    },
    async () => {
      const agents = await listAgents();
      return {
        content: [
          {
            type: "text",
            text: `VibeCorp includes ${agents.length} specialist agents.`,
          },
        ],
        structuredContent: { agents },
      };
    },
  );

  registerAppTool(
    server,
    "vibecorp_get_agent",
    {
      title: "Read a VibeCorp agent",
      description:
        "Returns the complete public Markdown definition for one VibeCorp specialist agent. Read-only.",
      inputSchema: z.object({
        agent_id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      }),
      outputSchema: z.object({
        agent: z.object({
          id: z.string(),
          title: z.string(),
          summary: z.string(),
          content: z.string(),
        }),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
      _meta: { ui: { resourceUri: RESOURCE_URI } },
    },
    async ({ agent_id }) => {
      const agent = await getAgent(agent_id);
      return {
        content: [
          {
            type: "text",
            text: `Loaded the ${agent.title} agent definition.`,
          },
        ],
        structuredContent: { agent },
      };
    },
  );

  return server;
}
