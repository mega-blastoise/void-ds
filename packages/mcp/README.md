# @void-ds/mcp

The Void DS [MCP](https://modelcontextprotocol.io) server. Coding agents use it to look up components, patterns, tokens and rules, and to validate code with the same engine as `void-ds check`.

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

```

- **Read-only:** no tool writes files. `void_gate` (contributor mode only) runs the repo's gates, which may rebuild `dist/`.
- **Offline:** the knowledge is bundled at build time from tokens, the component manifest, `@void-ds/knowledge`, the docs and `DESIGN.md`.
- **Budget:** each answer is capped at about 4k tokens, with a `cursor` for more.
- **Local only:** `--http` binds loopback addresses only and checks `Host` and `Origin` headers.

Tools, resources and prompts: see the [MCP server docs](https://void-ds.dev/get-started/mcp/) and SPEC-AGENTIC §6.
