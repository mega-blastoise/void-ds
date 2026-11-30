---
title: Introduction
description: What Void DS is, how its layers fit together, and which one you should reach for.
eyebrow: Get started
order: 1
---

Void DS is a cross-project design system. It is built in layers, and each layer is useful on its own:

```text
tokens  →  css  →  react
                └→  elements
```

- **Tokens** decide *what* things look like: colour roles, type, space, radius, motion.
- **CSS** decides *how* components look, reading only tokens.
- **React** and **elements** decide *behaviour*: focus, keyboard, ARIA, portals. Both render identical markup, so one stylesheet styles both.

## Brands and modes

There are three first-party brands — **Signal** (the default), **Neon** and **Editorial** — and each has a light and a dark mode. Brands share components and markup; only sys tokens differ.

```demo
theme/Scopes
```

## Which layer do I need?

| You're building… | Use |
|---|---|
| A React app | `@void-ds/react` + `@void-ds/css` |
| A server-rendered site, CMS theme or another framework | `@void-ds/elements` + `@void-ds/css` |
| Plain HTML or an email-ish surface | `@void-ds/css` classes, or just the tokens |
| A native app, canvas or chart | `@void-ds/tokens/resolved` (hex per brand × mode) |

> [!NOTE]
> The packages are pre-release and not yet on npm. Inside the monorepo, depend on them with `workspace:*`.

## Next

Read [Installation](/get-started/installation/), then [Theming](/get-started/theming/).
