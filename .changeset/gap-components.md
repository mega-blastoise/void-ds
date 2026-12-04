---
"@void-ds/css": minor
"@void-ds/react": minor
"@void-ds/lint": minor
"@void-ds/mcp": patch
---

Gap components from the A0 patterns. New: `Table` (header/body/footer/caption, sortable headers with `aria-sort`, selected rows, `size`, `striped`, `interactive`, `variant="surface"`, `TableEmpty`), `EmptyState` (icon, title with `level`, description, actions; `plain`/`dashed`/`surface`, three sizes), `Skeleton` and `SkeletonText` (text/rect/circle, or wrap real content with `loading`), `AppShell` (sidebar, header, main landmarks; stacks under 40rem of its own width) and `UnstyledButton` (a real button for custom triggers such as an avatar). `Nav` links gain `--void-nav-font-size`, `--void-nav-font-weight` and `--void-nav-min-height`. Prose no longer resizes `Heading` components placed inside it. `void/import-not-reimplement` now flags a raw `<table>` and suggests `UnstyledButton` for custom triggers. The empty-state, loading-states, table-toolbar and app-shell patterns use the new components and no longer list gaps.
