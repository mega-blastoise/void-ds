---
title: Button
description: Actions, in seven variants and four sizes, with icons, loading and groups.
eyebrow: Components · Foundations
---

## Variants

Use one solid button per view for the primary action. Secondary and ghost carry the rest.

```demo
button/Variants
```

## Tones

`tone` recolours a variant without changing its weight — a neutral solid for toolbars, a soft danger for reversible destructive actions.

```demo
button/Tones
```

## Sizes

```demo
button/Sizes
```

## Icons

Icons inherit size and colour. Icon-only actions use `IconButton`, which requires an `aria-label`.

```demo
button/WithIcons
```

## Loading, disabled and groups

`loading` keeps the button's width, shows a spinner and blocks activation.

```demo
button/States
```

## Links that look like buttons

Use `asChild` to render your router's link with button styles:

```tsx
<Button asChild><a href="/new">New project</a></Button>
```

## API

```api
Button IconButton
```
