---
id: "0003"
title: Rose hover is a brand signature (Signal, Neon)
status: accepted
date: 2026-11-25
rules: [OVERRIDE_SYS_NOT_REF]
---

## Context

In Signal and Neon, `accent-hover` resolves to rose rather than a darker azure. Reviewers, human and agent alike, flag it as a bug.

## Decision

It is intentional, and it's inherited from arcturus. In Signal and Neon, hover states pivot to rose (`accent-hover`, `secondary-hover` and `danger-hover` all point at rose). Editorial's accent hover stays in hue, because a reading brand shouldn't flash.

## Consequences

- Don't "fix" `accent-hover` in those brands. A consumer brand that wants an in-hue hover overrides the sys role.
- Because the primary hover and the danger hover share a hue in these brands, destructive actions always also carry their label and `variant="danger"`. Colour is never the only signal.
