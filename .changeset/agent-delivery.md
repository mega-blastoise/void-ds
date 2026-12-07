---
"@void-ds/agent": minor
"@void-ds/react": patch
---

Agent delivery (SPEC-AGENTIC A3). `void-ds init` sets up an app for Claude Code, Codex and Cursor: the Void DS steering block in AGENTS.md (imported from CLAUDE.md) or `.cursor/rules/void.mdc`, the MCP server in `.mcp.json` / `.codex/config.toml` / `.cursor/mcp.json`, the skills, and with `--hooks` the post-edit check. It is idempotent; `--check` reports drift and `--dry-run` lists changes. `@void-ds/agent` now ships five consumer skills (`void-ds-build`, `-review`, `-migrate`, `-brand`, `-a11y`), the steering block and a Claude Code plugin. `@void-ds/react/agent/SKILL.md` is now `void-ds-build`.
