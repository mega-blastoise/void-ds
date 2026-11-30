---
title: Colour
description: Semantic roles, tone slots and a contrast gate that runs on every build. Switch brand or mode in the header — every swatch below follows.
eyebrow: Foundations
order: 2
---

## Surfaces

Four stepped surfaces plus derived roles for raised cards, overlays, form fields and selection. Derived roles are mixed from brand roles, so they stay coherent in every brand.

```demo
colour/Surfaces
```

## Text and lines

```demo
colour/TextAndLines
```

## Accent

Each brand has one accent and one secondary. Hover, muted and wash variants are derived per brand.

```demo
colour/Accent
```

## Status tones

Info, success, warning and danger each get the same slots: base, `-hover`, `-fg`, `-wash`, `-muted`, `-border` and `-on`. Components never pick a status colour directly; they set `data-tone` and read `--void-tone-*`.

```demo
colour/StatusTones
```

> [!TIP]
> Danger is crimson, not orange, in every brand — so it never reads as "warning, but more".

## The contrast gate

Every build checks 23 foreground/background pairs for every brand in both modes — body text, muted text on cards and overlays, placeholder text, links, labels on solid and hover buttons, every status alert and solid badge, borders and focus rings. Translucent roles are composited over the canvas first, because that's what your eye sees.

| Pair | Minimum |
|---|---|
| Text, labels, links | 4.5 : 1 |
| Strong border, focus ring (non-text) | 3 : 1 |

A pair below its minimum fails `bun run build`.
