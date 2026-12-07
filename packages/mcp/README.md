# @void-ds/mcp

The Void DS [MCP](https://modelcontextprotocol.io) server. Coding agents use it to look up components, patterns, tokens and rules, to validate code with the same engine as `void-ds check`, and to preview what they built (`void_preview`: a headless-Chrome render with axe, token checks and a screenshot in several brand × mode themes).

```sh
claude mcp add void-ds -- npx -y @void-ds/mcp     # stdio
npx @void-ds/mcp --http                            # loopback HTTP on 127.0.0.1:7431/mcp
npx @void-ds/mcp --repo .                          # contributor mode, inside the void-ds repo
```

As a library:

```ts
import { serveStdio, createVoidMcpServer } from '@void-ds/mcp';

await serveStdio();                                   // newline-delimited JSON-RPC on stdin/stdout
const reply = await createVoidMcpServer().dispatch(msg); // or drive it yourself: one JSON-RPC message in, one reply out

// The preview engine on its own (what void_preview and the eval harness use):
import { renderPage, pageFor, THEMES, SYS_COLOR_ROLES } from '@void-ds/mcp/preview';

```

- **prev frames:** `void_preview` also takes `prev`, a [`@void-ds/prev`](../prev) composition with literal data, and renders it as a Void frame.
- **Agent log (opt-in):** `--log [path]` appends one JSON line per tool call (search gaps, components looked up, rules hit, preview outcomes; never code) to `.void-ds/agent-log.jsonl`. `void-ds report` summarises it.
- **Previews need Chrome** (or Chromium/Edge) on the machine; `VOID_DS_CHROME` points at it. Nothing is downloaded, and previewed code gets no network.
- **Read-only:** no tool writes files. `void_gate` (contributor mode only) runs the repo's gates, which may rebuild `dist/`.
- **Offline:** the knowledge, and the React + Void (+ `@void-ds/prev`) runtime previews load, are bundled at build time from tokens, the component manifest, `@void-ds/knowledge`, the docs and `DESIGN.md`.
- **Budget:** each answer is capped at about 4k tokens, with a `cursor` for more.
- **Local only:** `--http` binds loopback addresses only and checks `Host` and `Origin` headers.

Tools, resources and prompts: see the [MCP server docs](https://mega-blastoise.github.io/void-ds/get-started/mcp/) and SPEC-AGENTIC §6.
