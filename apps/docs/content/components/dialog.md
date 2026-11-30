---
title: Dialog
description: Modal dialogs and alert dialogs on Radix — focus is trapped, Escape closes, and focus returns to the trigger.
eyebrow: Components · Overlays
---

## Dialog

```demo
dialog/Form
```

## Alert dialog

For destructive or irreversible confirmations. It can't be dismissed by clicking outside, and focus starts on Cancel.

```demo
dialog/Destructive
```

> [!TIP]
> Dialogs portal to `<body>` but keep the brand and mode of the subtree that opened them — see [nested themes](/get-started/theming/#nested-themes).

## API

```api
Dialog AlertDialog
```
