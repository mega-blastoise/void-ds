# @void-ds/tokens

## 0.1.1

No changes in this release.

## 0.1.0

### Minor Changes

- 5de7161: Add `@void-ds/tokens/resolved` (`dist/json/resolved.json`): every sys colour role as sRGB hex per brand × mode (`#rrggbbaa` when translucent) plus each brand's font stacks, for surfaces that can't read CSS custom properties. Storybook's chrome is themed from it.
- 579a840: Initial token build: DTCG sources for Signal (default), Neon and Editorial; Style Dictionary pipeline with the palette v2 generator (gamut-mapped OKLCH ramps, Chakra-style tone slots, derived component roles); layered CSS per brand × mode, typed JS (bun/node/browser/iife), JSON, agent manifest, pre-paint theme script; contrast gate and tier checks; `void-tokens` CLI for consumer brands.

### Patch Changes

- 2e09693: Ship generated README.agent.md slices in every package and the void-ds-consume skill as @void-ds/react/agent/SKILL.md. Fix @void-ds/react peer ranges (^19) and Node16 type resolution in @void-ds/elements declarations.
- b9fbf04: @void-ds/css: initial release of the component stylesheet (29 components across T1–T4, reset, base), cascade-layered, with granular per-component files. @void-ds/tokens: add `--void-sys-color-white`, `--void-sys-color-black` and `--void-sys-shadow-thumb`.
- 72b13fc: Ship an MIT LICENSE in every package and add `repository`, `homepage` and `bugs` fields. Docs links (lint rule help, SARIF, CLI help, schema `$id`s) now point at https://mega-blastoise.github.io/void-ds/. All `@void-ds/*` packages now release at one shared version.
- 26596eb: `void_preview`: render TSX or HTML with the real packages in local headless Chrome and get axe (contrast included), untokened colours, sys roles in use, validate findings and a screenshot for your brand × mode plus a contrasting one; an MCP Apps view at `ui://void-ds/preview`; the engine is exported as `@void-ds/mcp/preview`. The `void-ds-build` skill and the steering block now run validate → preview → fix and tell apps to paint the page background. Fix: the count on an active `NavLink` uses `text-muted` (it missed AA in Neon); the contrast gate checks that pair.
