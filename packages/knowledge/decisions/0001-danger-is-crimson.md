---
id: "0001"
title: Danger is crimson, not orange
status: accepted
date: 2026-11-30
rules: [CONTRAST_GATE, USE_TONE_NOT_COLOR]
---

## Context

The first palette pass derived danger from the brand's rose and orange ramps. At a 25° hue the solid danger read as orange. In review it was rejected ("Not in love with the Danger orange choice") because it sat too close to warning.

## Decision

Danger uses a dedicated red ramp: hue 17° with −6° drift, solid at 600 in light mode and 500 in dark. Warning stays amber and info uses a separate sky ramp, so no status tone shares a hue with the brand accent. Signal and Neon keep rose for the danger *hover*, as part of their identity.

## Consequences

- Every brand needs a `red` ramp, and the contrast gate checks danger's `-fg`/`-wash` and `-on`/solid pairs.
- Agents must never pick "a red" for errors. They set `tone="danger"`.
