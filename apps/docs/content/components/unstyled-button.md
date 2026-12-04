---
title: Unstyled button
description: A real button with no look of its own, for custom triggers like an avatar.
eyebrow: Components · Foundations
---

## Avatar trigger

`UnstyledButton` keeps what a hand-rolled `<button>` loses: the focus ring, the pointer, the disabled state and `type="button"` (so it never submits a form). Use it as the `asChild` child of a trigger when the trigger is an avatar, a thumbnail or a whole row. Give it a name with `aria-label` when it holds only an image.

```demo
unstyledbutton/AvatarTrigger
```

For ordinary actions, use [Button or IconButton](/components/button/).

## API

```api
UnstyledButton
```
