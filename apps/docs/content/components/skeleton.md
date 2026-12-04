---
title: Skeleton
description: A placeholder shaped like the content that is loading.
eyebrow: Components · Feedback
---

## Shapes

`shape="text"` is one line of the current font, `rect` a block and `circle` an avatar. `SkeletonText` draws a paragraph. Lay them out like the content that will load, and put `aria-busy` and a label on the region: skeletons themselves are hidden from assistive tech.

```demo
skeleton/Shapes
```

## Wrapping content

Wrap the real content in `<Skeleton loading>`: it keeps its size while loading, so nothing jumps when it arrives.

```demo
skeleton/Wrapping
```

Use a [Spinner](/components/progress/) for a small inline wait, `Button loading` for a submitting action, and [Progress](/components/progress/) when the end is known. See the [loading states pattern](/patterns/loading-states/).

## API

```api
Skeleton
```
