---
"@void-ds/mcp": minor
"@void-ds/agent": minor
---

MCP server (SPEC-AGENTIC A4). New `@void-ds/mcp`: `createVoidMcpServer()` plus the `void-ds-mcp` bin (stdio, or `--http` on loopback). Ten read-only tools (`void_overview`, `void_search`, `void_component`, `void_pattern`, `void_tokens`, `void_choose_token`, `void_rules`, `void_validate`, `void_contrast`, `void_migrate`), `void://` resources, and the `build-screen`, `review-diff` and `new-brand` prompts. Knowledge is bundled, so it works offline; answers stay within about 4k tokens, with a cursor for more. `--repo` adds contributor tools (`void_impact`, `void_gate`, `void_story_states`). `@void-ds/agent` adds `void-ds mcp` as an alias.
