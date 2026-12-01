---
id: settings-page
title: Settings page
intent: Group settings into sections and make it obvious which apply instantly and which need saving.
components: [Card, Choice, Switch, Field, Input, Select, Button, Separator]
rules: [FIELD_WIRING, PRIMARY_ONCE]
demo: patterns/SettingsPage
variants: [react, html]
gaps: []
order: 2
---

## Recipe

```demo
patterns/SettingsPage
```

## Guidance

- One `Card` per section, with a title and a one-line description that says how changes apply.
- Settings that **apply instantly** use `Switch` in a `Choice` row, and there's no save button.
- Settings that are **submitted** live in a form card. Its footer has `Cancel` (secondary) and `Save changes` (primary).
- Don't mix instant and submitted controls in the same card.
- Put dangerous settings (delete, transfer) last, in their own card, using [destructive confirmation](/patterns/destructive-confirmation/).
