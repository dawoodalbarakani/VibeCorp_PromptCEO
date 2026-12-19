import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export interface AgentSummary {
  id: string;
  title: string;
  summary: string;
}

export interface AgentDocument extends AgentSummary {
  content: string;
}

const DEFAULT_AGENT_DIRECTORY = path.resolve(process.cwd(), ".claude", "agents");

function titleFromMarkdown(id: string, content: string): string {
  const heading = content.match(/^#\s+(.+)$/m)?.[1]?.trim();
  return heading || id.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function summaryFromMarkdown(content: string): string {
  const paragraphs = content
    .replace(/^#.*$/gm, "")
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return (paragraphs[0] || "VibeCorp specialist agent.").slice(0, 280);
}

function validateAgentId(agentId: string): string {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(agentId)) {
    throw new Error("Invalid agent identifier.");
  }
  return agentId;
}

export async function listAgents(
  directory = DEFAULT_AGENT_DIRECTORY,
): Promise<AgentSummary[]> {
  const files = (await readdir(directory))
    .filter((file) => file.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));

  return Promise.all(
    files.map(async (file) => {
      const id = file.slice(0, -3);
      const content = await readFile(path.join(directory, file), "utf8");
      return {
        id,
        title: titleFromMarkdown(id, content),
        summary: summaryFromMarkdown(content),
      };
    }),
  );
}

export async function getAgent(
  agentId: string,
  directory = DEFAULT_AGENT_DIRECTORY,
): Promise<AgentDocument> {
  const id = validateAgentId(agentId);
  const content = await readFile(path.join(directory, `${id}.md`), "utf8");
  return {
    id,
    title: titleFromMarkdown(id, content),
    summary: summaryFromMarkdown(content),
    content,
  };
}
