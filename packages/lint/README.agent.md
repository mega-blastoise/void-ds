# @void-ds/lint: agent notes

- Run `void-ds check --format json` (or `--changed` for just your edits). Each diagnostic has `rule` (rules v2 ID), `severity`, `file:line:column`, `message`, `fix` (a hint) and sometimes `autofix`.
- `error` = a MUST / MUST NOT rule; fix it before you finish. `warning` = SHOULD; fix it or say why not.
- `--fix` applies safe autofixes only (spacing on the 4px scale → `var(--void-sys-space-N)`).
- Never silence a finding to make the check pass. If a rule is wrong for the case, add `// eslint-disable-next-line void/<rule> -- <reason>` and mention it in your summary.
- Rule text, rationale and examples: DESIGN.md (rules section) or the docs Rules page.
