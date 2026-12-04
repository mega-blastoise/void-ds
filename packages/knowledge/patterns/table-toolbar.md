---
id: table-toolbar
title: Data table toolbar
intent: Let people search, filter and page through tabular data with consistent controls.
components: [Table, InputGroup, Input, Popover, Checkbox, Segmented, Badge, Pagination, ButtonGroup, Card]
rules: [USE_TONE_NOT_COLOR, ICON_BUTTON_LABEL]
demo: patterns/TableToolbar
variants: [react]
gaps: []
order: 7
---

## Recipe

```demo
patterns/TableToolbar
```

## Guidance

- Search sits on the left. Filters (in a `Popover`) and view options (`Segmented`) sit on the right.
- Status cells use `Badge` with a tone, never a coloured text span.
- The data is a `Table`: key column with `emphasis`, numbers with `align="end"`, sortable columns with `sort` + `onSort`.
- When a search or filter matches nothing, keep the toolbar and show a `TableEmpty` row (or `EmptyState size="sm"`) that offers to clear the filters.
- Pagination goes below the data, with a summary ("Showing 1 to 3 of 24").
