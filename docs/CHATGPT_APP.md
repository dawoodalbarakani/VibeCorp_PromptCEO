# VibeCorp ChatGPT App — hosted integration

## Current milestone: read-only foundation

This repository remains the source of truth for the original PromptCEO framework:
- 26 specialist agent definitions in `.claude/agents/`
- Skills in `skills/`
- Governance and coordination protocols in `protocols/`

The hosted ChatGPT integration is an additive layer. It does not replace or rewrite the original Claude Code workflow.

## Services

- Remote MCP endpoint: `/mcp` using Streamable HTTP.
- Dashboard: `/`
- Health check: `/health`
- Read-only agent API: `/api/agents` and `/api/agents/:agentId`

## Initial MCP tools

- `vibecorp_list_agents`: lists the public specialist agent roster.
- `vibecorp_get_agent`: returns one public agent definition.

Both tools are read-only and return structured content. The list tool is associated with the MCP Apps resource `ui://vibecorp/agents/v1.html`.

## Trust boundaries

This first milestone exposes only public framework definitions. It does not expose shell execution, arbitrary filesystem access, secrets, GitHub writes, deployment controls, or user-specific project data.

Before adding write-capable tools:
1. Implement OAuth 2.1 authentication and per-user authorization.
2. Add tenant/project-scoped persistence and migrations.
3. Enforce approval records server-side for consequential actions.
4. Add idempotency, audit events, rate limits, and request validation.
5. Add cross-tenant authorization tests.

## Local development

Requirements: Node.js 22.6 or later.

```sh
npm install
npm run typecheck
npm test
npm run build
npm start
```

The service listens on `PORT` (default `8787`).

## Coolify

The application is intended for the isolated Coolify project `VibeCorp`, environment `development`, with the domain `https://vibecorp.dev.momken.com`. The MCP endpoint is `https://vibecorp.dev.momken.com/mcp`.

Do not deploy this read-only milestone to production.
