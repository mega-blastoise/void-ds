# @void-ds/lint

## 0.1.1

No changes in this release.

## 0.1.0

### Minor Changes

- 6a16c0a: Gap components from the A0 patterns. New: `Table` (header/body/footer/caption, sortable headers with `aria-sort`, selected rows, `size`, `striped`, `interactive`, `variant="surface"`, `TableEmpty`), `EmptyState` (icon, title with `level`, description, actions; `plain`/`dashed`/`surface`, three sizes), `Skeleton` and `SkeletonText` (text/rect/circle, or wrap real content with `loading`), `AppShell` (sidebar, header, main landmarks; stacks under 40rem of its own width) and `UnstyledButton` (a real button for custom triggers such as an avatar). `Nav` links gain `--void-nav-font-size`, `--void-nav-font-weight` and `--void-nav-min-height`. Prose no longer resizes `Heading` components placed inside it. `void/import-not-reimplement` now flags a raw `<table>` and suggests `UnstyledButton` for custom triggers. The empty-state, loading-states, table-toolbar and app-shell patterns use the new components and no longer list gaps.
- 0d592e3: Enforcement (SPEC-AGENTIC A2). `@void-ds/lint` ships `eslint-plugin-void` (`@void-ds/lint/eslint`, 14 JSX/TS rules), the app Stylelint config (`@void-ds/lint/stylelint-app`) and the check engine (oxc for TS/TSX, Stylelint for CSS, project-wide `LOAD_CSS_ONCE` and `PROVIDERS_AT_ROOT`; pretty, JSON and SARIF output; safe autofixes). `@void-ds/agent` adds the `void-ds` CLI with `check` (`--changed`, `--fix`, `--hook` for Claude Code and Codex post-edit hooks). `@void-ds/react` adds `<VoidAudit />` and `auditDocument()`, dev-only runtime checks with rule IDs. Two new rules: `KNOWN_TOKENS` and `MANIFEST_PROPS`.

### Patch Changes

- 72b13fc: Ship an MIT LICENSE in every package and add `repository`, `homepage` and `bugs` fields. Docs links (lint rule help, SARIF, CLI help, schema `$id`s) now point at https://mega-blastoise.github.io/void-ds/. All `@void-ds/*` packages now release at one shared version.
