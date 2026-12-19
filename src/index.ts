import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hostHeaderValidation } from "@modelcontextprotocol/express";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { getAgent, listAgents } from "./agents.js";
import { createMcpServer } from "./mcp.js";

const SERVER_DIRECTORY = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIRECTORY = path.resolve(SERVER_DIRECTORY, "..", "public");
const PORT = Number(process.env.PORT ?? 8787);

const app = express();
app.disable("x-powered-by");
app.use(hostHeaderValidation([
  "vibecorp.dev.momken.com",
  "localhost",
  "127.0.0.1",
]));

app.get("/health", (_request, response) => {
  response.status(200).json({
    status: "ok",
    service: "vibecorp-chatgpt-app",
    mode: "read-only",
  });
});

app.get("/api/agents", async (_request, response, next) => {
  try {
    response.json({ agents: await listAgents() });
  } catch (error) {
    next(error);
  }
});

app.get("/api/agents/:agentId", async (request, response, next) => {
  try {
    response.json({ agent: await getAgent(request.params.agentId) });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      response.status(404).json({ error: "Agent not found." });
      return;
    }
    if (error instanceof Error && error.message === "Invalid agent identifier.") {
      response.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
});

app.get("/", (_request, response) => {
  response.sendFile(path.join(PUBLIC_DIRECTORY, "dashboard.html"));
});

app.all("/mcp", express.json({ limit: "1mb" }), async (request, response) => {
  const server = await createMcpServer();
  const transport = new NodeStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  response.on("close", () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  } catch (error) {
    console.error("MCP request failed:", error);
    if (!response.headersSent) {
      response.status(500).json({ error: "MCP request failed." });
    }
  }
});

app.use((_request, response) => {
  response.status(404).json({ error: "Not found." });
});

app.use((
  error: unknown,
  _request: express.Request,
  response: express.Response,
  _next: express.NextFunction,
) => {
  console.error("Request failed:", error);
  response.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`VibeCorp MCP server listening on port ${PORT}`);
});
