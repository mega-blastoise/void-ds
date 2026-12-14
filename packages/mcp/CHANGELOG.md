# @void-ds/mcp

## 0.1.1

### Patch Changes

- 4967ba0: Fix installing from npm: 0.1.0 of `@void-ds/css`, `@void-ds/mcp`, `@void-ds/agent` and `@void-ds/prev` was published with `workspace:*` dependency ranges, which npm can't resolve. Every internal dependency now names a real version. Use 0.1.1 or later.
- @void-ds/lint@0.1.1

## 0.1.0

### Minor Changes

- f2e59d1: The learning loop. `@void-ds/mcp`: an opt-in agent log (`--log`, `$VOID_DS_AGENT_LOG`) that records one line per tool call (search gaps, components looked up, rules hit, preview outcomes; never code), search hits carry `coverage`, and `void_migrate` orders versions numerically. `@void-ds/agent`: `void-ds report` (knowledge gaps, rules to promote into steering, confusing APIs), `void-ds migrate` (steps plus a codemod for renamed components and props, `--apply` to write), `void-ds drift` (versions, breaking releases, agent setup, violations) and `void-ds init --log`.
- d695cb4: MCP server (SPEC-AGENTIC A4). New `@void-ds/mcp`: `createVoidMcpServer()` plus the `void-ds-mcp` bin (stdio, or `--http` on loopback). Ten read-only tools (`void_overview`, `void_search`, `void_component`, `void_pattern`, `void_tokens`, `void_choose_token`, `void_rules`, `void_validate`, `void_contrast`, `void_migrate`), `void://` resources, and the `build-screen`, `review-diff` and `new-brand` prompts. Knowledge is bundled, so it works offline; answers stay within about 4k tokens, with a cursor for more. `--repo` adds contributor tools (`void_impact`, `void_gate`, `void_story_states`). `@void-ds/agent` adds `void-ds mcp` as an alias.
- 5904312: New package `@void-ds/prev`: Void DS for `@bundt/prev` frames. Ten data-bound fragments built from `@void-ds/react` (data table, stat group, detail card, record form, list, activity feed, alert banner, empty state, tabs panel, article) with defaulted Zod props and validated data, a Void layout map (`VoidFrame`, `frame.css`), frame theming (`voidFragments({ brand, mode, css })`, `renderVoidFrame`), shell states, and a fragment catalog (`fragments.json`). `@void-ds/mcp`: `void_preview` renders prev compositions (`prev` input), and `void://catalog` lists the fragments.
- 26596eb: `void_preview`: render TSX or HTML with the real packages in local headless Chrome and get axe (contrast included), untokened colours, sys roles in use, validate findings and a screenshot for your brand × mode plus a contrasting one; an MCP Apps view at `ui://void-ds/preview`; the engine is exported as `@void-ds/mcp/preview`. The `void-ds-build` skill and the steering block now run validate → preview → fix and tell apps to paint the page background. Fix: the count on an active `NavLink` uses `text-muted` (it missed AA in Neon); the contrast gate checks that pair.

### Patch Changes

- 714e010: `base.css` now paints the page: the outermost themed element (usually `<html>`) and every element that sets `data-void-mode` get `background-color: var(--void-sys-color-surface-0)`, so text and the surface behind it always come from the same theme. Dark mode no longer puts light text on the browser's white canvas. Mode-only scopes also recompute text colour instead of inheriting the parent mode's. The rules have zero specificity in the `void.base` layer, so any background an app sets still wins; `html { background: none }` opts out. Brand-only nested scopes stay transparent.
- d0dd461: `void_preview` gives Chrome the preview's whole timeout (30s by default) to start, not a fixed 15s, so a slow cold start no longer fails the first render.
- 6a16c0a: Gap components from the A0 patterns. New: `Table` (header/body/footer/caption, sortable headers with `aria-sort`, selected rows, `size`, `striped`, `interactive`, `variant="surface"`, `TableEmpty`), `EmptyState` (icon, title with `level`, description, actions; `plain`/`dashed`/`surface`, three sizes), `Skeleton` and `SkeletonText` (text/rect/circle, or wrap real content with `loading`), `AppShell` (sidebar, header, main landmarks; stacks under 40rem of its own width) and `UnstyledButton` (a real button for custom triggers such as an avatar). `Nav` links gain `--void-nav-font-size`, `--void-nav-font-weight` and `--void-nav-min-height`. Prose no longer resizes `Heading` components placed inside it. `void/import-not-reimplement` now flags a raw `<table>` and suggests `UnstyledButton` for custom triggers. The empty-state, loading-states, table-toolbar and app-shell patterns use the new components and no longer list gaps.
- 72b13fc: Ship an MIT LICENSE in every package and add `repository`, `homepage` and `bugs` fields. Docs links (lint rule help, SARIF, CLI help, schema `$id`s) now point at https://mega-blastoise.github.io/void-ds/. All `@void-ds/*` packages now release at one shared version.
- Updated dependencies [6a16c0a]
- Updated dependencies [72b13fc]
- Updated dependencies [0d592e3]
  - @void-ds/lint@0.1.0
