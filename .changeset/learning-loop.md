---
"@void-ds/agent": minor
"@void-ds/mcp": minor
---

The learning loop. `@void-ds/mcp`: an opt-in agent log (`--log`, `$VOID_DS_AGENT_LOG`) that records one line per tool call (search gaps, components looked up, rules hit, preview outcomes; never code), search hits carry `coverage`, and `void_migrate` orders versions numerically. `@void-ds/agent`: `void-ds report` (knowledge gaps, rules to promote into steering, confusing APIs), `void-ds migrate` (steps plus a codemod for renamed components and props, `--apply` to write), `void-ds drift` (versions, breaking releases, agent setup, violations) and `void-ds init --log`.
