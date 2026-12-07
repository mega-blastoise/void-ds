---
"@void-ds/mcp": minor
"@void-ds/agent": patch
"@void-ds/css": patch
"@void-ds/tokens": patch
---

`void_preview`: render TSX or HTML with the real packages in local headless Chrome and get axe (contrast included), untokened colours, sys roles in use, validate findings and a screenshot for your brand × mode plus a contrasting one; an MCP Apps view at `ui://void-ds/preview`; the engine is exported as `@void-ds/mcp/preview`. The `void-ds-build` skill and the steering block now run validate → preview → fix and tell apps to paint the page background. Fix: the count on an active `NavLink` uses `text-muted` (it missed AA in Neon); the contrast gate checks that pair.
