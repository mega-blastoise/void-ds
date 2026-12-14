# @void-ds/agent

## 0.1.1

### Patch Changes

- 4967ba0: Fix installing from npm: 0.1.0 of `@void-ds/css`, `@void-ds/mcp`, `@void-ds/agent` and `@void-ds/prev` was published with `workspace:*` dependency ranges, which npm can't resolve. Every internal dependency now names a real version. Use 0.1.1 or later.
- Updated dependencies [4967ba0]
  - @void-ds/mcp@0.1.1
  - @void-ds/lint@0.1.1

## 0.1.0

### Minor Changes

- 4e6fd20: Agent delivery (SPEC-AGENTIC A3). `void-ds init` sets up an app for Claude Code, Codex and Cursor: the Void DS steering block in AGENTS.md (imported from CLAUDE.md) or `.cursor/rules/void.mdc`, the MCP server in `.mcp.json` / `.codex/config.toml` / `.cursor/mcp.json`, the skills, and with `--hooks` the post-edit check. It is idempotent; `--check` reports drift and `--dry-run` lists changes. `@void-ds/agent` now ships five consumer skills (`void-ds-build`, `-review`, `-migrate`, `-brand`, `-a11y`), the steering block and a Claude Code plugin. `@void-ds/react/agent/SKILL.md` is now `void-ds-build`.
- f2e59d1: The learning loop. `@void-ds/mcp`: an opt-in agent log (`--log`, `$VOID_DS_AGENT_LOG`) that records one line per tool call (search gaps, components looked up, rules hit, preview outcomes; never code), search hits carry `coverage`, and `void_migrate` orders versions numerically. `@void-ds/agent`: `void-ds report` (knowledge gaps, rules to promote into steering, confusing APIs), `void-ds migrate` (steps plus a codemod for renamed components and props, `--apply` to write), `void-ds drift` (versions, breaking releases, agent setup, violations) and `void-ds init --log`.
- 0d592e3: Enforcement (SPEC-AGENTIC A2). `@void-ds/lint` ships `eslint-plugin-void` (`@void-ds/lint/eslint`, 14 JSX/TS rules), the app Stylelint config (`@void-ds/lint/stylelint-app`) and the check engine (oxc for TS/TSX, Stylelint for CSS, project-wide `LOAD_CSS_ONCE` and `PROVIDERS_AT_ROOT`; pretty, JSON and SARIF output; safe autofixes). `@void-ds/agent` adds the `void-ds` CLI with `check` (`--changed`, `--fix`, `--hook` for Claude Code and Codex post-edit hooks). `@void-ds/react` adds `<VoidAudit />` and `auditDocument()`, dev-only runtime checks with rule IDs. Two new rules: `KNOWN_TOKENS` and `MANIFEST_PROPS`.
- d695cb4: MCP server (SPEC-AGENTIC A4). New `@void-ds/mcp`: `createVoidMcpServer()` plus the `void-ds-mcp` bin (stdio, or `--http` on loopback). Ten read-only tools (`void_overview`, `void_search`, `void_component`, `void_pattern`, `void_tokens`, `void_choose_token`, `void_rules`, `void_validate`, `void_contrast`, `void_migrate`), `void://` resources, and the `build-screen`, `review-diff` and `new-brand` prompts. Knowledge is bundled, so it works offline; answers stay within about 4k tokens, with a cursor for more. `--repo` adds contributor tools (`void_impact`, `void_gate`, `void_story_states`). `@void-ds/agent` adds `void-ds mcp` as an alias.

### Patch Changes

- 714e010: `base.css` now paints the page: the outermost themed element (usually `<html>`) and every element that sets `data-void-mode` get `background-color: var(--void-sys-color-surface-0)`, so text and the surface behind it always come from the same theme. Dark mode no longer puts light text on the browser's white canvas. Mode-only scopes also recompute text colour instead of inheriting the parent mode's. The rules have zero specificity in the `void.base` layer, so any background an app sets still wins; `html { background: none }` opts out. Brand-only nested scopes stay transparent.
- 72b13fc: Ship an MIT LICENSE in every package and add `repository`, `homepage` and `bugs` fields. Docs links (lint rule help, SARIF, CLI help, schema `$id`s) now point at https://mega-blastoise.github.io/void-ds/. All `@void-ds/*` packages now release at one shared version.
- 26596eb: `void_preview`: render TSX or HTML with the real packages in local headless Chrome and get axe (contrast included), untokened colours, sys roles in use, validate findings and a screenshot for your brand × mode plus a contrasting one; an MCP Apps view at `ui://void-ds/preview`; the engine is exported as `@void-ds/mcp/preview`. The `void-ds-build` skill and the steering block now run validate → preview → fix and tell apps to paint the page background. Fix: the count on an active `NavLink` uses `text-muted` (it missed AA in Neon); the contrast gate checks that pair.
- Updated dependencies [714e010]
- Updated dependencies [d0dd461]
- Updated dependencies [6a16c0a]
- Updated dependencies [f2e59d1]
- Updated dependencies [72b13fc]
- Updated dependencies [0d592e3]
- Updated dependencies [d695cb4]
- Updated dependencies [5904312]
- Updated dependencies [26596eb]
  - @void-ds/mcp@0.1.0
  - @void-ds/lint@0.1.0
