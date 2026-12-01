---
id: "0005"
title: Brands override sys tokens only
status: accepted
date: 2026-11-23
rules: [OVERRIDE_SYS_NOT_REF, NO_RAW_COLOR, CONTRAST_GATE]
---

## Context

If a brand could restyle components directly, brands would fork the components, and the contrast guarantees would apply only to the default brand.

## Decision

A brand is a DTCG file that changes only `--void-sys-*` roles, plus a few personality tokens (hover lift, heading rule, prose rhythm). Component CSS reads only its own `--void-{component}-*` variables, which default to sys roles. Every brand × mode passes the same 23-pair contrast gate at build time.

## Consequences

- New brands, including consumer brands made with the CLI, get every component for free and stay AA.
- Agents re-theme by overriding sys roles, never ref ramps.
