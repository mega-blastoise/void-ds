# @void-ds/prev

Void DS as the visual language of [`@bundt/prev`](https://www.npmjs.com/package/@bundt/prev), the agent-native composition runtime. prev composes frames from typed fragments, binds data and streams them over SSR. This package gives it:

| Piece | What you get |
|---|---|
| **Fragment pack** | Ten data-bound fragments built from `@void-ds/react`: `void-data-table`, `void-stat-group`, `void-detail-card`, `void-record-form`, `void-list`, `void-activity-feed`, `void-alert-banner`, `void-empty-state`, `void-tabs-panel`, `void-article`. |
| **Layout map** | `VoidFrame` renders prev's solved layout with Void spacing tokens and content-height rows, and stacks to one column in narrow containers. |
| **Frame theme** | `brand` / `mode` on the frame (a `ThemeScope`, so portals match), or on `<html>` with `renderVoidFrame`. |
| **Shell** | Loading, empty and error states from Void components (`FragmentSkeleton`, `FragmentEmpty`, `FragmentError`, `FrameLoading`). |
| **Catalog** | `@void-ds/prev/fragments.json`: every fragment's description, tags and JSON Schemas for props, data and interactions, plus an example. `@void-ds/mcp` serves it in `void://catalog`. |

## Use it with prev's own server

prev 0.3 has no theme hook, so the fragments carry the theme and the CSS themselves:

```ts
import { createPrevServer } from '@bundt/prev';
import { voidFragments } from '@void-ds/prev';
import { voidCss } from '@void-ds/prev/server';

createPrevServer({
  fragments: voidFragments({ brand: 'signal', mode: 'light', css: voidCss() }),
  dataSources: [/* yours: ids `rows`, `stats`, `items`, `events`, `record`, `values`, `sections`, `article`, `message` bind automatically */],
}).listen();
```

## Or render Void frames yourself

Assemble a server from `@bundt/prev/server` building blocks and render frames with `renderVoidFrame` instead of prev's `renderFrame`. You get the Void layout map and theme on `<html>`, and prev's client runtime (`/prev/client.js` + glue) still works, because the DOM contract (`#prev-workspace`, `data-prev-fragment`) is kept:

```ts
import { VOID_FRAGMENTS } from '@void-ds/prev';
import { renderVoidFrame } from '@void-ds/prev/server';

const stream = await renderVoidFrame(result.frame, VOID_FRAGMENTS, result.resolvedData, { brand: 'neon', mode: 'dark' });
```

## Fragments

- **Props** are closed enums and plain strings with defaults: an intent composition (prev passes `{}`) always renders. No `style` or `className` passthrough.
- **Data** is parsed with each fragment's Zod schema. Missing data renders an empty state that names the key to bind; data of the wrong shape renders an error that says which field is wrong.
- **Interactions** (`page`, `sort`, `select`, `open`, `action`, `submit`, …) are prev click interactions (`data-prev-interaction`), so they work in prev's server-rendered frames without hydration.
- **Descriptions** start from the fragment's own summary and end with the intent of the Void pattern it implements, so prev's intent resolver and `list_fragments` read Void's wording.

Write your own with `voidFragment({ id, name, pattern, summary, tags, props, data, interactions, example, render })`.

## Preview without a server

`void_preview` in `@void-ds/mcp` renders a composition (fragments with literal data) in headless Chrome, in any brand × mode, with axe and token checks:

```json
{ "prev": { "layout": "dashboard", "fragments": [{ "fragmentId": "void-stat-group", "data": { "stats": [{ "label": "Revenue", "value": 128400, "format": "currency" }] } }] } }
```

## Requirements

`react` and `react-dom` 19, `zod` 4, and `@bundt/prev` ^0.3 when you run frames with prev (types only otherwise: prev's entry points import `bun:sqlite`, so this package never imports prev at runtime). Load `@void-ds/css` and `@void-ds/prev/frame.css` once, or inline both with `voidCss()`.
