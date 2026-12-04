---
"@void-ds/lint": minor
"@void-ds/agent": minor
"@void-ds/react": minor
---

Enforcement (SPEC-AGENTIC A2). `@void-ds/lint` ships `eslint-plugin-void` (`@void-ds/lint/eslint`, 14 JSX/TS rules), the app Stylelint config (`@void-ds/lint/stylelint-app`) and the check engine (oxc for TS/TSX, Stylelint for CSS, project-wide `LOAD_CSS_ONCE` and `PROVIDERS_AT_ROOT`; pretty, JSON and SARIF output; safe autofixes). `@void-ds/agent` adds the `void-ds` CLI with `check` (`--changed`, `--fix`, `--hook` for Claude Code and Codex post-edit hooks). `@void-ds/react` adds `<VoidAudit />` and `auditDocument()`, dev-only runtime checks with rule IDs. Two new rules: `KNOWN_TOKENS` and `MANIFEST_PROPS`.
