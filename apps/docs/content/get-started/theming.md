---
title: Theming
description: Pick a brand and mode with two attributes, nest themes on any subtree, and make your own brand.
eyebrow: Get started
order: 3
---

## Two attributes

A theme is two data attributes. Put them on `<html>`, or on any element to theme just that subtree:

```html
<html data-void-brand="neon" data-void-mode="dark">
```

Leave `data-void-mode` off and the mode follows the operating system. Every colour role is a `light-dark()` pair, so there's a single stylesheet for both modes.

## Paint the page

Void DS sets text colour and fonts on a themed element, and every surface component (Card, Dialog, Menu) paints its own background. The page background is yours. Set it once, in unlayered CSS:

```css
body { background: var(--void-sys-color-surface-0); }
```

Without it, text that sits directly on the page keeps the browser's white canvas behind it, and in dark mode light text on white fails contrast. A `ThemeScope` region with a different mode from the page needs the same treatment: give it `background: var(--void-sys-color-surface-0)`.

## In React

`VoidThemeProvider` owns the choice, persists it to `localStorage` and writes the attributes. `ThemeSwitcher` is a ready-made control. The switcher in this site's header is exactly that; the one below is scoped to its own box:

```demo
theme/Switchers
```

```api
ThemeSwitcher
```

## Nested themes

`ThemeScope` themes a subtree. It also tells portalled descendants — dialogs, menus, selects, tooltips — to carry the same attributes, so an overlay opened from a dark panel is dark too.

```demo
theme/Scopes
```

> [!IMPORTANT]
> Override only `--void-sys-*` tokens. `--void-ref-*` are primitives, and changing them breaks the guarantees the contrast gate makes.

## Override a token

Your CSS is unlayered, so it always beats the library's layers. Re-theme with ordinary custom properties:

```css
[data-void-brand="signal"] {
  --void-sys-radius-md: 0.25rem;
}
.checkout {
  --void-button-radius: 999px;
}
```

## Make a brand

Brands are DTCG token files. The CLI scaffolds one from a first-party brand, then builds it through the **same** generator and gates:

```bash
bunx @void-ds/tokens brand init nebula --from signal --name "Nebula"
bunx @void-ds/tokens check --brand nebula.tokens.json
bunx @void-ds/tokens build --brand nebula.tokens.json --out dist
```

`build` writes `nebula.css`, scoped to `[data-void-brand="nebula"]`. Load it after `@void-ds/css` and set the attribute. If any of the 23 contrast pairs fails in either mode, `check` and `build` exit non-zero.
