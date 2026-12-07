---
name: void-ds-contribute
description: Add or change a token, brand, component, story or element inside the Void DS repo. Use for any edit under packages/ or apps/ in ~/dev/void-ds.
---

# Contributing to Void DS

Read `AGENTS.md`, then the SPEC section for what you are touching. These must pass before you are done:

```sh
bun run build        # tokens (contrast gate + check:refs) → css → react → elements → storybooks
bun run lint         # stylelint (no colour literals, no !important, naming)
bun run check        # check-refs (CSS + TSX), check:manifest, docs:design --check
bun run typecheck && bun run test
```

Two MCP servers help here (neither is configured for you; add them to your agent):
- **Void DS, contributor mode:** `node packages/mcp/dist/cli.js --repo .` adds `void_impact`, `void_gate` and `void_story_states`; `void_preview` renders a change in every brand × mode.
- **Storybook:** while `bun run --cwd apps/storybook dev` runs, `http://localhost:6006/mcp` serves `docs-list`/`docs-show` (from the components manifest), `stories-preview` and `stories-changed`. In Claude Code: `claude mcp add --transport http storybook http://localhost:6006/mcp`.

## Tokens (`packages/tokens/src`)

1. Brands author inputs only: `ref.color.<family>` ramp `{ hue, chroma }` (or neutral) and `sys.color.<role>` with `$extensions["dev.void-ds"].dark`. Derived roles and tone slots are generated; never hand-write them.
2. Re-theme through `sys`, never `ref` (ID: OVERRIDE_SYS_NOT_REF). Categories are a closed list (`lib/checks.ts`).
3. The contrast gate (23 pairs × brand × mode) must stay green (ID: CONTRAST_GATE).

## CSS (`packages/css/src/components/<name>.css`)

1. Wrap rules in `@layer void.components`. Selectors target `.void-*` or `[data-*]`; variants are `:where([data-variant=…])`.
2. Properties read `var(--_void-x, var(--void-x))`. Variants and persistent states set public vars; `:hover` / `:active` / `:focus-visible` set private `--_void-*` vars registered with `@property { inherits: false }` in the same file (SPEC §5.2).
3. No colour literals, no `!important`, no new hues — mix brand roles (ID: NO_RAW_COLOR, NO_IMPORTANT).
4. Register a new file in `src/components.txt` at its cascade position; run `bun run stickersheet:states` after building.

## React (`packages/react/src/components/<Name>/`)

`<Name>.tsx` · `<Name>.meta.ts` · `<Name>.stories.tsx` · `<Name>.test.tsx` · `index.ts` (SPEC §7.2):
- Extend the element/Radix props; spread rest; merge `className`; `ref` as a prop; `asChild` where it makes sense; variants → `data-*` (omit defaults); no inline styles; no CSS imports.
- `'use client'` only if the module uses Radix interactivity, state or context.
- Portalled content spreads `useScopeAttrs()` (ID: PORTAL_SCOPE).
- Every `states` entry in the meta needs a story that shows it (`check:manifest`), and tests include axe.

## Elements (`packages/elements/src/elements/<name>.ts`)

Emit the same classes and data attributes as React (parity tests use `renderToStaticMarkup`). Wrappers adopt late children via `watchChildren`. Register with `define()`.

## Never

- Edit generated files: `DESIGN.md`, `DESIGN.<brand>.md`, `README.agent.md`, `packages/react/agent/SKILL.md`, `packages/agent/plugin/`, `packages/agent/steering.md`, the `.claude/skills` copies, `custom-elements.json`, `stickersheet/force-states.css`, `packages/react/src/generated/*`.
- Modify `deckvault` or `arcturus` (read-only references).
- Publish, or push to a remote, without an explicit request.

## Pull requests

End every PR description with an **Uncertainty** section: what you could not verify (a brand or mode you didn't look at, a browser, a screen reader), assumptions you made, and anything a reviewer should check by eye. "None" is an acceptable answer only when you checked.
