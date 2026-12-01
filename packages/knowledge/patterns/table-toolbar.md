---
id: table-toolbar
title: Data table toolbar
intent: Let people search, filter and page through tabular data with consistent controls.
components: [InputGroup, Input, Popover, Checkbox, Segmented, Badge, Pagination, ButtonGroup, Prose, Card]
rules: [USE_TONE_NOT_COLOR, ICON_BUTTON_LABEL]
demo: patterns/TableToolbar
variants: [react]
gaps: [No Table component; tabular data is wrapped in Prose size="sm" until one exists.]
order: 7
---

## Recipe

```demo
patterns/TableToolbar
```

## Guidance

- Search sits on the left. Filters (in a `Popover`) and view options (`Segmented`) sit on the right.
- Status cells use `Badge` with a tone, never a coloured text span.
- Pagination goes below the data, with a summary ("Showing 1 to 3 of 24").

> [!WARNING]
> Void DS has no `Table` component yet. This recipe borrows `Prose`'s table styles; replace them when a Table lands.
