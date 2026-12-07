# @void-ds/agent

The `void-ds` CLI for coding agents and CI (SPEC-AGENTIC §2, §5.2–5.3).

```sh
void-ds check                     # lint ./src (or .) against Void DS rules
void-ds check --changed           # only lines changed since git HEAD
void-ds check --format json|sarif # for agents / GitHub code scanning
void-ds check --fix               # apply safe autofixes
void-ds check --hook              # post-edit hook (reads the hook payload on stdin)
void-ds init [--log]              # agent setup: steering, MCP, skills (--log: turn on the agent log)
void-ds report                    # summarise .void-ds/agent-log.jsonl: knowledge gaps, rules broken, confusing APIs
void-ds drift                     # versions, breaking releases, agent setup and violations (exit 1 if drifted)
void-ds migrate [--apply]         # upgrade steps + codemod for renamed components and props
void-ds mcp [--log]               # the Void DS MCP server
```

Exit codes: `0` clean or warnings only, `1` errors, `2` hook findings (fed back to the agent).

**Claude Code** (`.claude/settings.json` or a plugin's `hooks/hooks.json`):

```json
{ "hooks": { "PostToolUse": [{ "matcher": "Edit|Write|MultiEdit", "hooks": [{ "type": "command", "command": "npx void-ds check --hook" }] }] } }
```

The hook checks only the file the agent just edited, only lines changed since `HEAD`, and prints at most 20 findings. `void-ds init` (A3) will write this for you, plus the Codex equivalent.
