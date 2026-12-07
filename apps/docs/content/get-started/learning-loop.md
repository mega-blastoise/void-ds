---
title: Keeping agents on track
description: See where coding agents struggle with Void DS in your app, upgrade across releases with a codemod, and catch drift before it piles up.
eyebrow: Get started
order: 10
---

Agents get better at Void DS when the knowledge they read gets better. Four commands close that loop. Each one runs locally and sends nothing anywhere.

| Command | What it answers |
|---|---|
| `void-ds report` | Where do agents struggle in this app? |
| `void-ds drift` | How far has this app drifted from Void DS? |
| `void-ds migrate` | What changes when I upgrade, and can it be done for me? |
| `void-ds init --check` | Are the agent files (steering, skills, MCP config) current? |

## See where agents struggle

Turn on the agent log once:

```sh
npx void-ds init --log
```

This adds `--log` to the Void MCP server in your agent's config and git-ignores `.void-ds/`. While agents work, the server appends one line per tool call to `.void-ds/agent-log.jsonl`. It records names and counts only, never your code. After a week or so:

```sh
npx void-ds report
```

The report has three signals:
- **Knowledge gaps:** searches with no good answer, grouped by meaning ("date picker" and "date-pickers" count once), most-asked first.
- **Rules agents break:** what `void_validate` caught, by how many sessions hit each rule. A rule that agents break often but that isn't in the steering block is a **promotion candidate**.
- **Possibly confusing APIs:** components agents looked up and then didn't use.

Send the JSON (`void-ds report --format json`) to the Void DS team, or keep it for your own conventions.

## Check for drift

```sh
npx void-ds drift
```

It lists the installed `@void-ds/*` versions against the newest this CLI knows (`--latest <version>` to compare with another). It also lists any breaking releases in between, stale agent files and rule violations by rule. It exits 1 when anything drifted, so a scheduled CI job can open an issue with its output.

## Upgrade across a breaking release

```sh
npx void-ds migrate          # the steps, plus every change the codemod would make
npx void-ds migrate --apply  # write them
```

The codemod renames components and props in code that imports from `@void-ds/react`, including aliased and `import * as` imports. It leaves components of yours that happen to share a name alone. Anything it can't see through, like spread props or computed access, is listed under "Not done automatically". Update every `@void-ds/*` package together, then run `void-ds check` and `void-ds init --check`.

## Inside the Void DS repo

The same signals drive Void DS itself. A curator agent turns reports from many apps, plus the eval suite's failures, into draft changes to patterns and component guidance (`bun run eval curate`). A release can't ship if the eval scores regress (`bun run eval gate`).
