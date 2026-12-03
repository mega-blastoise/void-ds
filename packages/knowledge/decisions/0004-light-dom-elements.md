---
id: "0004"
title: Web components use light DOM
status: accepted
date: 2026-11-30
rules: [LOAD_CSS_ONCE]
---

## Context

Shadow DOM would isolate styles, but `@void-ds/css`, the brand tokens and consumers' overrides then couldn't reach inside. Each element would need its own copy of the CSS.

## Decision

`@void-ds/elements` renders into the light DOM and maps its attributes onto the same classes and `data-*` attributes as the React components. A parity test compares their markup.

## Consequences

- One stylesheet and one override surface serve both.
- Elements adopt late children with a MutationObserver, because the HTML parser can call `connectedCallback` before the children exist.
