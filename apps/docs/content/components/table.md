---
title: Table
description: Records with the same fields, so people can scan, compare and sort them.
eyebrow: Components · Data
---

## Basic

A native `<table>`: `TableHeader`, `TableBody`, `TableFooter` and `TableCaption`, with `TableRow`, `TableHead` and `TableCell`. Right-align numbers with `align="end"`; figures are tabular so columns line up. Mark the key column with `emphasis`.

```demo
table/Basic
```

## Sorting and selection

Pass `sort` and `onSort` to a `TableHead` and it becomes a sort button; the sorted column gets `aria-sort`. A selected row takes `selected`. Use `interactive` when rows respond to hover.

```demo
table/Sortable
```

## Variants and density

`variant="surface"` puts the table on a raised card. `size` sets row density (`sm`, `md`, `lg`) and `striped` adds zebra rows. Wide tables scroll sideways inside their wrapper instead of stretching the page.

```demo
table/Variants
```

For search, filters and paging around a table, see the [table toolbar pattern](/patterns/table-toolbar/). When there are no rows, show an [EmptyState](/components/empty-state/) or a `TableEmpty` row.

## API

```api
Table
```
