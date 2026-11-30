---
title: Tokens
description: Three tiers of CSS custom properties, generated from W3C design-token files by Style Dictionary.
eyebrow: Foundations
order: 1
---

## Three tiers

| Tier | Prefix | Who uses it |
|---|---|---|
| Reference | `--void-ref-*` | Primitives: colour ramps, the space scale, raw durations. Only sys tokens read them. |
| System | `--void-sys-*` | Semantic roles: `surface-0`, `text-muted`, `accent`, `danger-wash`. **The only thing a brand overrides.** |
| Component | `--void-{component}-*` | Each component's public knobs, e.g. `--void-button-radius`. Component CSS reads only its own. |

> [!WARNING]
> Never point component CSS (or your overrides) at a `--void-ref-*` token. Ref ramps are brand-scoped and can change shape between brands.

## Sources

Tokens are DTCG JSON under `packages/tokens/src`: global `ref` and `sys` files, plus one file per brand. A brand file supplies palette inputs (a hue and chroma per family), light/dark role pairs, fonts, radii and a few personality tokens. The build expands it into full ramps with an OKLCH generator fitted to Tailwind's scale, then maps every ramp into the sRGB gamut.

## Outputs

| Import | Contents |
|---|---|
| `@void-ds/tokens/css` | Core variables plus the default brand |
| `@void-ds/tokens/css/all` | Every brand |
| `@void-ds/tokens/css/brands/<id>` | One brand, scoped to `[data-void-brand="<id>"]` |
| `@void-ds/tokens` | Typed JS: `tokens.sys.color.accent` → `"var(--void-sys-color-accent)"`, `brands`, `themeScript` |
| `@void-ds/tokens/json` | Every token with its exact CSS declaration |
| `@void-ds/tokens/resolved` | Every sys colour as hex per brand × mode, plus font stacks |
| `@void-ds/tokens/manifest` | Machine-readable summary for agents |

The resolved hex file is for surfaces that can't read CSS variables. Storybook's own chrome is themed from it.

## In TypeScript

```ts
import { tokens } from '@void-ds/tokens';

const style = { color: tokens.sys.color.accent }; // "var(--void-sys-color-accent)"
```
