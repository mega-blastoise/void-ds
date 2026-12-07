---
name: void-ds-migrate
description: Upgrade an app between Void DS versions — renamed or deprecated components and props, codemods, token changes. Use when bumping any @void-ds/* package or when check reports deprecated APIs.
---

# Migrate across Void DS versions

1. **Find the versions.** Read the installed `@void-ds/*` versions from `package.json` / the lockfile. Every `@void-ds/*` package moves together, to the same version.
2. **Get the steps.** With MCP: `void_migrate from:<installed> to:<target>` returns ordered steps, codemod commands and renames. Without it: the packages' `CHANGELOG.md`.
3. **Deprecations.** `@void-ds/react/manifest` lists `deprecated: { since, replacedBy, codemod? }` per component. Run the codemod when there is one; otherwise replace by hand using `void_component <replacedBy>`.
4. **Upgrade**, then build and run `npx void-ds check` on the whole app (not `--changed`): renamed props surface as `MANIFEST_PROPS`, removed variables as `KNOWN_TOKENS`.
5. **Custom brands:** rebuild them with `bunx @void-ds/tokens build --brand <file>`; the contrast gate must pass on the new version (ID: CONTRAST_GATE).
6. **Agent files:** run `npx void-ds init --check` and then `npx void-ds init` to refresh the steering block and skills.

Report: versions from → to, each step done, anything left manual, and the final `void-ds check` result.
