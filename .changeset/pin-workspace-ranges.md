---
'@void-ds/css': patch
'@void-ds/mcp': patch
'@void-ds/agent': patch
'@void-ds/prev': patch
---

Fix installing from npm: 0.1.0 of `@void-ds/css`, `@void-ds/mcp`, `@void-ds/agent` and `@void-ds/prev` was published with `workspace:*` dependency ranges, which npm can't resolve. Every internal dependency now names a real version. Use 0.1.1 or later.
