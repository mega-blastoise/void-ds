---
title: Visually hidden
description: Content for screen readers only.
eyebrow: Components · Foundations
---

## Usage

Repeated actions get a unique accessible name; sighted users get the context from the row:

```demo
visuallyhidden/RowActions
```

It also labels icon-only controls — though for buttons, `IconButton` with `aria-label` is simpler:

```tsx
<Button variant="ghost" iconOnly>
  <TrashIcon />
  <VisuallyHidden>Delete project</VisuallyHidden>
</Button>
```

## API

```api
VisuallyHidden
```
