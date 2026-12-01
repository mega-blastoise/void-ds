---
id: destructive-confirmation
title: Destructive confirmation
intent: Prevent irreversible loss while keeping the decision fast and unambiguous.
components: [AlertDialog, Button, DialogIcon]
rules: [DESTRUCTIVE_CONFIRM, LABEL_VERB_FIRST, DIALOG_HAS_TITLE]
demo: patterns/DestructiveConfirmation
variants: [react, html]
gaps: []
order: 3
---

## Recipe

```demo
patterns/DestructiveConfirmation
```

## Guidance

- The trigger is soft or ghost `danger` in context. Only the dialog's final action is solid `danger`.
- The title asks the question **with the object's name**. The description says what is lost and that it can't be undone.
- The action button repeats the verb and object ("Delete workspace"). Cancel says what it keeps ("Keep workspace") or just "Cancel".
- If the action can be undone, don't confirm at all. Do it, then offer **Undo** in a [toast](/patterns/feedback-choice/).
