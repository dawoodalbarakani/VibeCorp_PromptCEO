import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getAgent, listAgents } from "../src/agents.js";

describe("agent registry", () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(os.tmpdir(), "vibecorp-agents-"));
    await mkdir(directory, { recursive: true });
    await writeFile(
      path.join(directory, "backend-dev.md"),
      "# Backend Developer\n\nBuilds and maintains backend services.\n",
      "utf8",
    );
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("lists Markdown agent definitions with a useful summary", async () => {
    await expect(listAgents(directory)).resolves.toEqual([
      {
        id: "backend-dev",
        title: "Backend Developer",
        summary: "Builds and maintains backend services.",
      },
    ]);
  });

  it("loads the full definition for a valid agent identifier", async () => {
    const agent = await getAgent("backend-dev", directory);
    expect(agent.content).toContain("Builds and maintains backend services.");
    expect(agent.title).toBe("Backend Developer");
  });

  it("rejects path traversal identifiers", async () => {
    await expect(getAgent("../README", directory)).rejects.toThrow(
      "Invalid agent identifier.",
    );
  });
});
