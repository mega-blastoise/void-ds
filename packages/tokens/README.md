# @void-ds/tokens

Design tokens for Void DS. The sources are W3C DTCG JSON, built with Style Dictionary into layered CSS custom properties for every **brand × mode**, plus typed JS, JSON, an agent manifest and a pre-paint theme script.

**Status:** Phase 1 (SPEC §11). The package is `"private": true` until the Gate 2 publish.

## Use

```css
@import "@void-ds/tokens/css";            /* layers, global tokens, modes, Signal (default) on :root */
@import "@void-ds/tokens/css/brands/neon"; /* add brands on demand, or use css/all for all three */
```

```html
<html data-void-brand="neon" data-void-mode="dark">  <!-- both optional; they nest on any subtree -->
<script>/* inline @void-ds/tokens/theme-script here to restore the saved brand/mode before first paint */</script>
```

```ts
import { tokens, brands, themeScript, cssVar } from '@void-ds/tokens';
tokens.sys.color.accent; // "var(--void-sys-color-accent)"
```

| Export | Contents |
|---|---|
| `@void-ds/tokens` | Typed token names, brand metadata, `themeScript`, `cssVar()` (bun / node / browser builds) |
| `/css` | `@layer` order, global ref and sys tokens, mode rules, reduced-motion rules, the default brand |
| `/css/brands/<id>` | One brand, scoped to `[data-void-brand="<id>"]` |
| `/css/all` | `/css` plus every first-party brand |
| `/json` | Every token with its exact CSS value and `$extensions` |
| `/manifest` | Agent manifest: the public theming surface and its rules |
| `/theme-script` | The minified pre-paint snippet (~250 B) |
| `/iife` | `window.VoidTokens` for pages without a bundler |

## Sources

```
src/global/ref.tokens.json     brand-independent primitives (space, type, motion, shadows, z)
src/global/sys.tokens.json     brand-independent semantic tokens
src/brands/<id>.tokens.json    one brand: palette inputs, role pairs, fonts, radii, personality, prose
lib/                           generator, renderer, contrast gate, tier checks (TypeScript)
examples/nebula.tokens.json    a consumer brand built with the CLI
```

A brand authors only *inputs*:
- **Palette:** `ref.color.<family>` with `$extensions["dev.void-ds"].ramp = { hue, chroma }` or `.neutral = { hue, chroma, lightness? }`.
- **Roles:** `sys.color.<role>`, with the light value in `$value` and the dark one in `$extensions["dev.void-ds"].dark`.

The build expands the palette into gamut-mapped OKLCH ramps fitted to Tailwind v4, and derives the tone slots and component roles (SPEC §5.3, §5.5.2).

## Gates

`bun run build` fails if any check fails:
- **contrast:** 24 pairs per brand × mode, WCAG 2.2 AA, with translucent roles composited the way a browser paints them.
- **check:refs:** tiers, dangling aliases and the closed category vocabulary.

The report is written to `dist/reports/contrast.json`.

## Consumer brands

```sh
bunx @void-ds/tokens brand init acme --from signal   # scaffold acme.tokens.json
bunx @void-ds/tokens build --brand acme.tokens.json  # gate + emit acme.css
```

Load `acme.css` after `@void-ds/tokens/css` and set `data-void-brand="acme"`. Any token the brand omits falls through to the default brand. `examples/nebula.tokens.json` is a worked example. Deckvault's original Nebula values failed the gate in three places, and its `changes` list records the fixes.
