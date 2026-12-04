# @void-ds/agent: agent notes

- After editing UI code, run `void-ds check --changed --format json` and fix every `error` before you finish; fix `warning`s or say why not.
- With the post-edit hook installed you'll see findings automatically after each edit: fix them in your next edit.
- `void-ds check --fix` applies safe autofixes (spacing tokens). Everything else needs a real fix; the `fix` field says how.
- `void-ds mcp` serves the Void DS MCP server (same as `@void-ds/mcp`): use `void_validate` on code before writing it to disk.
