# Upstream proposals for @bundt/prev

`@void-ds/prev` stays additive: it never edits bundt. These are the changes in prev that would let it drop its workarounds. Each is for the bundt maintainer to accept, change or decline. Found while building against the published `@bundt/prev@0.3.0`.

| # | Proposal | Why | Workaround today |
|---|---|---|---|
| 1 | **A `renderShell` / theme hook** on `PrevServerConfig` (frame document head, `<html>` attributes, placeholder and error components) | Frame chrome is hard-coded (`renderFrame`'s inline `<style>`, `FragmentSkeleton`'s `color: '#888'`, system-ui font), so a design system can't style the frame | `voidFragments({ css })` hoists Void CSS from inside each fragment; `renderVoidFrame` for servers assembled from `@bundt/prev/server` |
| 2 | **A pluggable layout renderer** (`renderLayout(frame, cells)`) instead of the generated grid CSS | `generateGridCSS` fixes rows at `1fr` of `100vh` and gaps in px; it ignores the design system's spacing and doesn't collapse on narrow screens | `VoidFrame` re-renders the same positions with `frame.css` |
| 3 | **Per-fragment `examples`** on `FragmentDefinition` (props + data) | The intent resolver and `list_fragments` could show agents a working call; tests and previews could use them | `@void-ds/prev` keeps `example` on its own spec and in `fragments.json` |
| 4 | **A frame-level `attributes` field** (e.g. `data-void-brand` / `data-void-mode`), settable by `compose_frame` and `mutate_frame` | Brand and mode should belong to the frame and change by mutation | Theme is fixed per server (`voidFragments({ brand, mode })`) or per render (`renderVoidFrame`) |
| 5 | **Entry points that don't import `bun:sqlite` eagerly** | `import { defineFragment } from '@bundt/prev'` fails under Node because `index.js` pulls in the SQLite database; fragment packs can't import prev at runtime | `@void-ds/prev` imports prev types only and builds definitions structurally |
| 6 | **Zod 4 internals in the intent resolver** (`hasRequiredSchemaFields` reads `_def.typeName`, which Zod 4 doesn't set) | Every non-empty params schema counts as required under Zod 4, so the resolver never binds sources whose params are all optional | Use data sources with an empty `params` object for intent binding |
| 7 | **Interaction payloads from form state** (e.g. `data-prev-collect="form"` to serialise the enclosing form) | Frames aren't hydrated, so a submit click can only send a static payload; `void-record-form`'s values don't reach the server | `submit` sends `{}`; apps read values another way |
| 8 | **Re-expose the chat panel config** (`ChatConfig` was removed from public exports in 0.2) | A Void-styled chat panel needs `renderMessage` / `renderInput` | Chat panel not themed (deferred) |
