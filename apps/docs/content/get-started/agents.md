---
title: Working with agents
description: Void DS is written to be read by coding agents as well as people — a manifest, a generated DESIGN.md and stable rule IDs.
eyebrow: Get started
order: 5
---

## The manifest

`@void-ds/react/manifest` is a JSON description of every component: props and their data attributes, anatomy, states, keyboard map, and do / don't guidance. The API tables on this site are rendered from it, so the docs and the agents read the same source.

```ts
import manifest from '@void-ds/react/manifest';
manifest.components.find((c) => c.name === 'Button');
```

## DESIGN.md and README.agent.md

`DESIGN.md` at the repo root is generated from tokens and metas: brands, quick colours per brand × mode, every component and the rules. Each package has a `README.agent.md` slice. CI fails if either drifts (`bun run docs:design --check`).

## Rules with IDs

Guidance is written as stable, citable rules — for example:

- Override only `--void-sys-*` tokens to re-theme; never `--void-ref-*`.
- Brands and modes nest: set `data-void-brand` / `data-void-mode` on any subtree.
- Never hard-code a status colour; use `data-tone` and the `--void-sys-color-{tone}-*` slots.

## Skills

Two Claude Code skills ship with the repo: `void-ds-consume` (build UI with the system) and `void-ds-contribute` (change the system without breaking the gates), plus implementor and reviewer agents.
