# @void-ds/prev: agent notes

- Compose prev frames from the `void-*` fragments. Their ids, descriptions, prop / data / interaction JSON Schemas and an example each are in `@void-ds/prev/fragments.json` (and `void://catalog` → `fragments` in the Void MCP server).
- Every prop has a default; pass only what the user asked for. Props are closed: no `style`, `className` or colours. Status colour comes from `tone` (accent, neutral, info, success, warning, danger).
- Bind data by key (`rows`, `stats`, `record`, `items`, `events`, `values`, `sections`, `article`, `message`). A fragment with missing data shows an empty state naming the key; wrong-shaped data shows an error naming the field. Fix the binding, not the fragment.
- Before handing a frame over, render it with `void_preview` (`prev: { layout, fragments: [{ fragmentId, props, data }] }`) in the user's brand and mode, and fix what it reports.
- Use one primary action per frame: at most one fragment with a primary button label (`actionLabel` on detail-card / empty-state, `submitLabel` on record-form).
- New fragments: `voidFragment({ … })` from `@void-ds/prev`, built only from `@void-ds/react` components, with an `example`. Run `void-ds check` on the source.
