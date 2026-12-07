---
title: Working with agents
description: Void DS is written to be read by coding agents as well as people — a manifest, a generated DESIGN.md and stable rule IDs.
eyebrow: Get started
order: 5
---

## Set up your app

Run this once at the root of your app, and again after upgrading Void DS:

```sh
npx void-ds init            # detects Claude Code, Codex and Cursor; defaults to Claude Code + Codex
npx void-ds init --hooks    # also check every file the agent edits (Claude Code)
npx void-ds init --check    # in CI: fail when the agent files are out of date
```

| | Claude Code | Codex | Cursor |
|---|---|---|---|
| Steering (always loaded, about 700 tokens) | `AGENTS.md` block, imported from `CLAUDE.md` | `AGENTS.md` block | `.cursor/rules/void.mdc` |
| MCP server | `.mcp.json` | `.codex/config.toml` | `.cursor/mcp.json` |
| Skills | `.claude/skills/void-ds-*` | `.agents/skills/void-ds-*` | referenced from the rule file |
| Post-edit check | `.claude/settings.json` with `--hooks` | by hand (Codex hooks are experimental) | ESLint in the editor |

`init` only touches what it owns: the steering block sits between `<!-- void-ds:begin v1 -->` markers, MCP and hook entries are merged by name, and a second run changes nothing. It never rewrites your ESLint config; it prints the two lines to add.

## Skills

Skills load when the task matches. Each stays under 5k tokens and points to the MCP tools for detail.

| Skill | For |
|---|---|
| `void-ds-build` | Building or changing UI: pattern first, real components, validate before finishing |
| `void-ds-review` | Reviewing a diff: `void-ds check` plus the judgement rules a linter can't check |
| `void-ds-migrate` | Upgrading across versions |
| `void-ds-brand` | Creating or tuning a brand, with the contrast gate |
| `void-ds-a11y` | An accessibility audit of a screen |

They ship in `@void-ds/agent/skills`, and as a Claude Code plugin in `@void-ds/agent/plugin` (skills, MCP server and hook together). A sixth, `void-ds-contribute`, is for changing Void DS itself and lives in this repo.

## Without MCP

- `DESIGN.md` follows [Google's DESIGN.md format](https://github.com/google-labs-code/design.md) and passes its linter: tokens for the default brand in the front matter, then every component and rule. `DESIGN.signal.md`, `DESIGN.neon.md` and `DESIGN.editorial.md` hold each brand's tokens. Use them for prototyping and design tools.
- This site publishes [`/llms.txt`](/llms.txt), `/llms-full.txt`, and every page as Markdown (`/components/button.md`), with demos as source and API tables as Markdown.

## The manifest

`@void-ds/react/manifest` is a JSON description of every component: props and their data attributes, anatomy, states, keyboard map, and do / don't guidance. The API tables on this site are rendered from it, so the docs and the agents read the same source.

```ts
import manifest from '@void-ds/react/manifest';
manifest.components.find((c) => c.name === 'Button');
```

## DESIGN.md and README.agent.md

`DESIGN.md` at the repo root is generated from tokens and metas. Each package has a `README.agent.md` slice. CI fails if either drifts (`bun run docs:design --check`).

## Rules with IDs

Guidance is written as stable, citable rules — for example:

- Override only `--void-sys-*` tokens to re-theme; never `--void-ref-*`.
- Brands and modes nest: set `data-void-brand` / `data-void-mode` on any subtree.
- Never hard-code a status colour; use `data-tone` and the `--void-sys-color-{tone}-*` slots.
