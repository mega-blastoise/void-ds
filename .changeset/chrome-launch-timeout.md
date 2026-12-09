---
'@void-ds/mcp': patch
---

`void_preview` gives Chrome the preview's whole timeout (30s by default) to start, not a fixed 15s, so a slow cold start no longer fails the first render.
