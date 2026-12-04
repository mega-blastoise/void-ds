---
title: Nav
description: Navigation links, horizontal for headers and vertical for sidebars — like the ones on this page.
eyebrow: Components · Navigation
---

## Horizontal

```demo
nav/Horizontal
```

## Vertical

```demo
nav/Vertical
```

## Restyling

Change links through Nav's public variables, never by overriding its properties. A long, quiet sidebar like this site's sets:

```css
.my-sidebar .void-navlink {
  --void-nav-fg: var(--void-sys-color-text-muted);
  --void-nav-font-weight: 400;
  --void-nav-font-size: var(--void-sys-text-sm);
  --void-nav-min-height: 2rem;
}
```

## API

```api
Nav
```
