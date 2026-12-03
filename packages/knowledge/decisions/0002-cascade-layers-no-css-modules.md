---
id: "0002"
title: Cascade layers and plain CSS, no CSS modules
status: accepted
date: 2026-11-23
rules: [NO_IMPORTANT, LOAD_CSS_ONCE, OVERRIDE_VIA_COMP_VAR]
---

## Context

The predecessor systems used a mix of CSS modules and global CSS. Overrides needed specificity hacks, and the web components couldn't share the React styles.

## Decision

All component CSS is plain CSS in the layers `void.reset, void.tokens, void.themes, void.base, void.components, void.utilities`. Variants are data attributes, and the public knobs are `--void-{component}-*` custom properties. There are no CSS modules and no CSS-in-JS.

## Consequences

- Consumer CSS is unlayered, so it always wins. `!important` is never needed.
- React and the custom elements render the same classes, so one stylesheet styles both.
- Class names are a public API. Renaming one is a breaking change.
