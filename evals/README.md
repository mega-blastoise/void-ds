# Void DS evals

The agent eval harness from SPEC-AGENTIC §8.1 (phase A1). It answers one question: **does a given way of delivering Void DS to a coding agent make the agent's UI code better?** The harness covers tasks, fixture apps, delivery conditions, agent adapters and deterministic scoring.

> **Live runs spend model tokens.** `bun run eval` is a dry run unless you pass `--live`. Only the repo owner starts live runs.

## Commands

```sh
bun run eval list                                   # the 40 tasks (smoke, held-out, kind, pattern)
bun run eval --condition none,t0 --agent claude     # dry run: the smoke set, each command printed, nothing started
bun run eval --condition t0-mcp --agent claude,codex --tasks all --repeat 3 --live --label 2026-12-baseline
bun run eval prepare sign-in --condition t0-mcp --agent claude   # one workspace to inspect, plus its command
bun run eval score <workspace> --task sign-in       # score any workspace (rescore after a scorer change)
bun run eval selftest                               # every reference scores clean, every untouched fixture doesn't
bun run eval report 2026-12-baseline                # results/<label>/runs.jsonl → results/<label>/report.md
```

Options for `run`:
- `--tasks smoke|all|public|heldout|id,…` selects tasks; the default is `smoke`.
- `--repeat n` sets how many runs each cell gets.
- `--model` picks the agent's model.
- `--max-budget-usd` caps each Claude Code run.
- `--timeout` is in seconds; the default is 900.
- `--keep` keeps each workspace so you can inspect it.
- `--label` names the results directory.

## Tasks

`tasks/<id>/` holds three things:
- `task.md`: frontmatter plus the prompt;
- `start/`: optional, laid over the fixture first (edit tasks);
- `reference/`: the reference solution.

The task set has 40 tasks:
- **Variants:** 32 React and 8 HTML. The HTML tasks use `@void-ds/elements` plus the CSS classes.
- **Kinds:** page, component, edit and theme.
- **Patterns:** all 12 knowledge patterns are covered.
- **Smoke:** `smoke: true` marks the 10-task nightly set (AQ-5).
- **Held-out:** `heldout: true` marks 6 tasks that curator agents must never see (§11). None of them is in the smoke set.

Prompts describe the UI the way a product person would. They never mention Void DS, so the condition is the only Void context the agent gets. The harness appends one fixed sentence per variant that says where the screen lives.

## Workspaces

Each run gets a fresh git repo in the OS temp dir, outside this monorepo. That keeps the repo's own `AGENTS.md` and `CLAUDE.md` out of the agent's context. The fixture apps already paint the page background (`src/app.css`), as Void's theming guide asks; that's app setup, not part of the task. Each workspace is built in this order:
1. The fixture app (`fixtures/react` or `fixtures/elements`), then any `start/` files.
2. `node_modules`: symlinks to this repo's built packages, because they aren't on npm yet.
3. The condition's files.
4. A commit tagged `eval-base`.

Everything the agent changes after `eval-base` is what gets scored.

## Conditions

| Condition | What the agent gets |
|---|---|
| `none` | Nothing beyond the installed packages |
| `t0` | The T0 steering block in `AGENTS.md`, plus `CLAUDE.md` → `@AGENTS.md` for Claude Code |
| `t0-skills` | T0 + the five consumer skills |
| `t0-mcp` | T0 + the MCP server |
| `t0-mcp-hook` | T0 + MCP + the post-edit `void-ds check --hook` (Claude Code only) |
| `design-md` | `DESIGN.md` at the root, with a one-line `AGENTS.md` pointer to it |

The T0+ conditions run the real `void-ds init --agent <agent> [--hooks]`, then delete the tiers the condition leaves out, so what gets measured is what we ship. The MCP entry points at `node packages/mcp/dist/cli.js` instead of `npx @void-ds/mcp` until the package is published.

`t0-mcp-hook` doesn't run for Codex, because `init` writes no Codex hook. Those cells are reported as skipped.

## Agents

Both agents run headless and isolated from the user's own setup:

| Agent | Command | Isolation |
|---|---|---|
| Claude Code | `claude -p … --output-format json --permission-mode acceptEdits` | `--setting-sources project,local` (no user settings, hooks or plugins). `--strict-mcp-config`, adding `--mcp-config .mcp.json` only under MCP conditions. Bash is limited to `npx void-ds check` and `npx tsc`. |
| Codex | `codex exec --json --ephemeral --sandbox workspace-write` | `--ignore-user-config` (no user MCP servers or profiles; auth still comes from `CODEX_HOME`). The MCP server is passed with `-c mcp_servers.void-ds.*` only under MCP conditions. |

Cost comes from each CLI's own output:
- **Claude Code:** tokens, turns and cost in USD from the JSON result.
- **Codex:** tokens from `turn.completed` events. Its "turns" counts completed items (messages, commands, tool calls), which isn't the same unit as Claude Code's turns.

## Metrics

Every metric is deterministic and works offline:

| Metric | How |
|---|---|
| Violations / KLOC | `@void-ds/lint` `checkProject` on the changed files (errors + warnings) per 1,000 added lines. For HTML, `<style>` blocks go through the app Stylelint config. |
| Re-implementation | `IMPORT_NOT_REIMPLEMENT` hits, plus raw HTML elements that have a Void equivalent (`<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`, `<progress>`, `<dialog>`, `<hr>`) without a `void-` class. The report shows the share of runs with at least one hit. |
| a11y | axe-core (WCAG 2.x A and AA rules) on a headless render: happy-dom, with React rendered through `createRoot`. It runs in a subprocess with a timeout. |
| Theme robustness (lint) | Hits on rules for values that only look right in one theme: `NO_RAW_COLOR`, `USE_TONE_NOT_COLOR`, `NO_RAW_SPACING`, `KNOWN_TOKENS`, `TOKEN_ROLE_MATCH`, `NO_PRIVATE_VARS`, `OVERRIDE_SYS_NOT_REF`, `THEME_VIA_ATTRIBUTES`. |
| Theme robustness (render, A5) | The app is built and rendered in all six brand × mode themes in local Chrome with the `void_preview` engine (`@void-ds/mcp/preview`). It counts visible colours on author-styled elements that match no sys colour role in that theme, and axe violations with real layout (colour contrast included). It's skipped when no Chrome is found or with `--no-browser`. |
| Composition fidelity | Jaccard similarity between the Void components the solution uses and the reference's set. Layout and type primitives (Stack, Grid, Container, Text, Heading, …) are left out. Valid props is the share of literal enum props whose value the manifest allows. |
| Builds + types | `Bun.build` of the app entry; `tsc --noEmit` for React. |
| Cost | Tokens, turns and wall time per run. |
| First-pass clean | The run builds and typechecks, renders without an exception, and has no check errors, no re-implementation and no axe violations (happy-dom). Unchanged since A1, so baselines compare. |
| Strict clean (A5) | First-pass clean, and clean in every brand × mode in Chrome: no untokened colours, no axe violations, no runtime errors. |

**Known limits:**
- **No layout in happy-dom.** The first-pass axe run has `color-contrast` off. The Chrome render (strict clean) checks contrast.
- **Overlays render closed.** Dialog, popover and menu content is never opened in either render, so axe doesn't see inside it.
- **Composition is approximate.** Jaccard against a single reference undercounts valid alternatives (for example, Choice + Switch instead of a Field). Read it as a trend across conditions, not a per-run grade.

## Results

`results/<label>/runs.jsonl` gets one record per run (schema 1): the task, condition, agent, model, cost and full score. `report.md` is generated from those records. Commit the baseline so later phases can compare against it (§9, Gate B).
