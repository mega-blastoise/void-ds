---
"@void-ds/css": minor
"@void-ds/agent": patch
"@void-ds/mcp": patch
"@void-ds/react": patch
---

`base.css` now paints the page: the outermost themed element (usually `<html>`) and every element that sets `data-void-mode` get `background-color: var(--void-sys-color-surface-0)`, so text and the surface behind it always come from the same theme. Dark mode no longer puts light text on the browser's white canvas. Mode-only scopes also recompute text colour instead of inheriting the parent mode's. The rules have zero specificity in the `void.base` layer, so any background an app sets still wins; `html { background: none }` opts out. Brand-only nested scopes stay transparent.
