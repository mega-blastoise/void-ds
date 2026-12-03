---
id: "0006"
title: The manifest is the source; docs and agent context are generated
status: accepted
date: 2026-11-30
rules: [IMPORT_NOT_REIMPLEMENT]
---

## Context

In arcturus, `DESIGN.md` and the code disagreed (finding A1): the docs described one primary colour and the button used another. Hand-written agent docs drift the same way. Atlassian also found that agents re-implement components when their context describes the internals.

## Decision

Component knowledge lives in typed `*.meta.ts` files next to the code. Knowledge above the component level lives in `@void-ds/knowledge`. `DESIGN.md`, the `README.agent.md` files, the docs API tables, and later the MCP responses and steering snippets are all generated from these, and every generated file has a `--check` drift gate in CI. Agent-facing material describes *usage*, not internals.

## Consequences

- Fixing documentation means editing a meta or a knowledge file, never a generated file.
- Agents are pointed at real components (`examples` link to live demos) instead of being given enough detail to rebuild them.
