---
title: Generative UI (prev)
description: Let a runtime agent compose screens from Void fragments with @bundt/prev, styled, themed and checked like the rest of your app.
eyebrow: Get started
order: 9
---

[`@bundt/prev`](https://www.npmjs.com/package/@bundt/prev) lets an agent compose a screen at runtime. The agent picks typed **fragments**, binds them to data sources, and prev solves a layout and streams the frame. `@void-ds/prev` makes those frames Void: the fragments are built from `@void-ds/react`, the layout uses Void spacing, and the frame follows your brand and mode.

Two kinds of agent use Void DS:
- **Coding agents** write your app's source. They use the [MCP server](/get-started/mcp/), the [rules](/get-started/rules/) and `void-ds check`.
- **Runtime agents** compose screens for your users while the app runs. They use prev with the Void fragment pack.

## Install

```sh
bun add @void-ds/prev @void-ds/css @bundt/prev react react-dom zod
```

## Serve Void fragments from prev

```ts
import { createPrevServer } from '@bundt/prev';
import { voidFragments } from '@void-ds/prev';
import { voidCss } from '@void-ds/prev/server';

createPrevServer({
  fragments: voidFragments({ brand: 'signal', mode: 'light', css: voidCss() }),
  dataSources: [projects, stats, activity],
}).listen();
```

An agent connected to prev's tools can now ask for "a dashboard of project stats, a records table and recent activity". prev's intent resolver matches the request against each fragment's description, which ends with the intent of the Void pattern it implements.

## The fragments

| Fragment | Data | Pattern |
|---|---|---|
| `void-data-table` | `rows`: records | Table toolbar |
| `void-stat-group` | `stats`: label, value, change | Dashboard header |
| `void-detail-card` | `record`: one record | |
| `void-record-form` | `values` (optional) | Settings page |
| `void-list` | `items`: title, description, badge | |
| `void-activity-feed` | `events`: actor, action, time | |
| `void-alert-banner` | `message` (optional) | |
| `void-empty-state` | none | Empty state |
| `void-tabs-panel` | `sections`: label, body | |
| `void-article` | `article`: title, byline, body | Long-form article |

Every prop has a default, so a fragment always renders. Props are closed: there's no `style` or `className`, and colour comes from `tone`. If a data source is missing, the fragment shows an empty state that names the data key to bind. If the data has the wrong shape, it shows an error naming the field.

## Check a frame before you ship it

`void_preview` in the [MCP server](/get-started/mcp/) renders a composition with literal data in headless Chrome, in any brand and mode. It returns accessibility and token findings and a screenshot:

```json
{
  "prev": {
    "layout": "primary-detail",
    "fragments": [
      { "fragmentId": "void-data-table", "props": { "title": "Projects" }, "data": { "rows": [{ "name": "Northwind", "owner": "Ada L." }] } },
      { "fragmentId": "void-detail-card", "props": { "title": "Northwind" }, "data": { "record": { "plan": "Team", "seats": 24 } } }
    ]
  },
  "brand": "neon",
  "mode": "dark"
}
```

Every fragment in the pack renders with no accessibility violations and no colours outside the tokens, in all six brand and mode combinations. A test checks this.

## Limits today

prev 0.3 renders frames on the server without hydration. Fragment interactions (`page`, `sort`, `submit`, …) are click events that prev sends to the server. Form field values don't travel with them yet. The changes prev would need are listed in `packages/prev/UPSTREAM.md`.
