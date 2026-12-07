# @void-ds/agent: agent notes

- After editing UI code, run `void-ds check --changed --format json` and fix every `error` before you finish; fix `warning`s or say why not.
- With the post-edit hook installed you'll see findings automatically after each edit: fix them in your next edit.
- `void-ds check --fix` applies safe autofixes (spacing tokens). Everything else needs a real fix; the `fix` field says how.
- `void-ds mcp` serves the Void DS MCP server (same as `@void-ds/mcp`): use `void_validate` on code before writing it to disk.
- Upgrading Void DS: `void-ds migrate` (dry run) for the steps and codemod preview, then `void-ds migrate --apply`; finish everything under "Not done automatically" and run `void-ds check`.
- `void-ds drift` summarises versions, breaking releases, stale agent files and violations; `void-ds report` summarises the agent log (if `--log` is on). Read them; don't edit `.void-ds/agent-log.jsonl`.
