---
title: Rules
description: Every rule has a stable ID, a reason, and the check that enforces it. Agents cite the IDs; lint messages use them.
eyebrow: Get started
order: 6
---

Rules come in four levels: **MUST**, **MUST NOT**, **SHOULD** and **SHOULD NOT**. MUST rules fail [`void-ds check`](/get-started/checking/) as errors; SHOULD rules are warnings. **Judgement** rules are for human and agent reviewers.

## App rules

```rules
scope:app
```

## Content rules

```rules
scope:content
```

## Tokens and brands

```rules
scope:brand
```
