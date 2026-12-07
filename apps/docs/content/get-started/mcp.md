---
title: MCP server
description: Give your coding agent the real components, patterns, tokens and rules, plus the same validator CI runs. Local, read-only and offline.
eyebrow: Get started
order: 8
---

`@void-ds/mcp` is a [Model Context Protocol](https://modelcontextprotocol.io) server. Instead of guessing props or inventing colours, the agent asks Void DS: which component fits, what its props are, which colour role is right, and whether the code it just wrote passes the [rules](/get-started/rules/).

## Install

```sh
# Claude Code
claude mcp add void-ds -- npx -y @void-ds/mcp

# Codex (~/.codex/config.toml)
[mcp_servers.void-ds]
command = "npx"
args = ["-y", "@void-ds/mcp"]
```

`void-ds mcp` in `@void-ds/agent` is the same server. It runs over stdio; for tools that can't start a process, `void-ds-mcp --http` serves streamable HTTP on `127.0.0.1:7431`. Any other address is refused, and there is no hosted endpoint.

- **Read-only.** No tool writes files: code comes back as text for the agent to apply.
- **Offline.** All knowledge is bundled in the package at build time, so answers match the version you installed.
- **Small answers.** Each answer stays under about 4k tokens; longer ones end with a `cursor` for the next page.

## Tools

| Tool | Ask it for |
|---|---|
| `void_overview` | Brands and modes, setup and the top rules. Call it once per task. |
| `void_search` | Components, patterns, tokens, rules or docs by what you need ("confirm before deleting"). Each hit says why it matched. |
| `void_component` | Props with their data attributes, composition, states, keyboard and ARIA, do and don't, when to avoid it, CSS variables and example source. |
| `void_pattern` | A screen recipe (sign in, settings page, destructive confirmation…) as React or static HTML. |
| `void_tokens` | Sys tokens with resolved values per brand × mode. |
| `void_choose_token` | The colour role for an intent ("error text on a card"), checked for contrast. |
| `void_rules` | Rules with rationale, fix and examples. |
| `void_validate` | The same engine as `void-ds check`, for TSX, CSS or HTML. |
| `void_contrast` | The WCAG ratio between two roles or colours, composited like the contrast gate. |
| `void_preview` | Renders TSX, HTML or a [`@void-ds/prev` composition](/get-started/prev/) with the real packages in headless Chrome. Returns axe violations (contrast included), colours no token explains, the sys roles in use, validate findings and a screenshot, for your theme plus one contrasting brand × mode. |
| `void_migrate` | Upgrade steps between versions. |

### Previews

`void_preview` needs Chrome, Chromium or Edge on the machine; set `VOID_DS_CHROME` to its executable if it isn't in the usual place. Nothing is downloaded. The page is served from a loopback address, and the browser blocks every request to another origin, so previewed code can't reach the network. Only `react`, `@void-ds/react` and `@void-ds/prev` imports resolve in TSX; pass a component (exported) or a bare JSX snippet. To check a prev frame, pass `prev` (fragments with literal data) instead of `code`.

In hosts that support [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview), the result also opens as an interactive view (`ui://void-ds/preview`) with the screenshot and findings. Other hosts get the same findings as text plus the PNG.

Resources mirror the tools for hosts that prefer them: `void://overview`, `void://rules`, `void://components/{name}`, `void://patterns/{id}`, `void://tokens/{brand}/{mode}`, `void://docs/{path}`, `void://design.md` and `void://catalog` (components, patterns and the prev fragments), plus the preview view `ui://void-ds/preview`. Three prompts are included: `build-screen`, `review-diff` and `new-brand`.

## Contributor mode

Inside the Void DS repo, `void-ds-mcp --repo` adds tools for changing the system itself:

- `void_impact` lists what a component or token change touches: stylesheets, elements, docs, patterns, brands and contrast pairs.
- `void_gate` runs a repo gate (contrast, refs, manifest, design, docs or void) and returns its failures.
- `void_story_states` lists the declared states that no story shows.

## Agent log

Start the server with `--log` (or run `void-ds init --log`, which adds it to your MCP config) and it appends one line per tool call to `.void-ds/agent-log.jsonl`: search queries and whether they found a good answer, the components looked up, the rules `void_validate` reported, and preview outcomes. It never records your code, only names and counts. Nothing is sent anywhere. `void-ds report` turns it into a list of what to fix; see [Keeping agents on track](/get-started/learning-loop/).

`VOID_DS_AGENT_LOG=/path/to/log.jsonl` does the same without the flag. The older `VOID_DS_MCP_LOG` still works.
