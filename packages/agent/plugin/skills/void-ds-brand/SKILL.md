---
name: void-ds-brand
description: Create or tune a Void DS brand (colours, fonts, radii, personality) for an app. Use when asked for a custom theme, brand colours, or a new look built on Void DS.
---

# Create or tune a brand

A brand changes **sys tokens and personality tokens only**: never components, never `ref` primitives used directly (ID: OVERRIDE_SYS_NOT_REF). The tokens CLI needs Bun.

## Steps

```sh
bunx @void-ds/tokens brand init acme --from signal --name "Acme"   # scaffold acme.tokens.json
# edit: ramps (hue, chroma), sys roles and their dark values, fonts, radii
bunx @void-ds/tokens check --brand acme.tokens.json                # gates only
bunx @void-ds/tokens build --brand acme.tokens.json --out src/theme # emits acme.css
```

Load `acme.css` **after** `@void-ds/css` and apply it with `data-void-brand="acme"` (ID: THEME_VIA_ATTRIBUTES).

## Rules of thumb

- Start from the closest first-party brand (`signal` neutral/product, `neon` expressive, `editorial` reading).
- Change the accent ramp's hue first; keep chroma moderate so text roles still pass.
- Every role needs a light **and** a dark value. Check pairs as you go with `void_contrast fg:<role> bg:<role> brand:acme` or a hex.
- Danger stays red, warning amber, success green, info blue: shift them, don't swap them. Never add a hue inside a component.
- The **contrast gate** (text, UI and focus pairs × light and dark) must pass; `build` fails otherwise (ID: CONTRAST_GATE). Fix the role, never the gate.

Report: the brand file, the roles you changed and why, and the gate output.
