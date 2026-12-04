---
title: Checking your code
description: One rule engine for agents, editors and CI. Every finding names a rule ID, says how to fix it, and fixes it for you when that's safe.
eyebrow: Get started
order: 7
---

`void-ds check` lints app code against the [rules](/get-started/rules/): JSX and TypeScript for components, props and style objects, plain CSS for tokens and overrides. The ESLint plugin, the Stylelint config, the agent hook and the MCP server's `void_validate` all run the same rules, so an agent sees exactly what CI sees.

```sh
bunx void-ds check                     # ./src (or .)
bunx void-ds check --changed           # only lines changed since git HEAD
bunx void-ds check --format json       # for agents; sarif for GitHub code scanning
bunx void-ds check --fix               # apply the safe autofixes
```

MUST rules are errors (exit code 1). SHOULD rules are warnings. A finding reads like this:

```text
src/settings.tsx:14:11  error    Button variant="primary" is not a Void value; use "solid" | "secondary" | "soft" | "outline" | "ghost" | "plain" | "danger" (MANIFEST_PROPS)
src/settings.tsx:20:39  warning  Raw spacing 12 in `gap`; use var(--void-sys-space-3) (or Stack/Grid `gap`) (NO_RAW_SPACING)  [fixable]
```

## What it catches

- **Re-implementations:** a raw `<button>`, `<input type="checkbox">`, `role="tablist"` or a copied `void-*` class where a Void component exists (`IMPORT_NOT_REIMPLEMENT`).
- **Props and tokens that don't exist:** `variant="primary"`, `<Stack gap={5}>`, `var(--void-color-primary)` (`MANIFEST_PROPS`, `KNOWN_TOKENS`). Both fail silently at runtime, so they're errors.
- **Colour:** literals in style objects, CSS and Tailwind classes (`NO_RAW_COLOR`); status colours picked by hand instead of `tone` (`USE_TONE_NOT_COLOR`); a role used for the wrong job, like a surface colour for text (`TOKEN_ROLE_MATCH`).
- **Structure and accessibility:** controls outside `Field` or `Choice` (`FIELD_WIRING`), unlabelled icon buttons (`ICON_BUTTON_LABEL`), dialogs without a title (`DIALOG_HAS_TITLE`), a missing `ToastProvider` or `TooltipProvider` (`PROVIDERS_AT_ROOT`).
- **Consistency:** raw spacing (`NO_RAW_SPACING`, autofixed when it's on the scale), two primary buttons in one view (`PRIMARY_ONCE`), "OK" and Title Case labels (`LABEL_VERB_FIRST`).
- **Overrides:** setting private `--_void-*` vars, editing `--void-ref-*` primitives, restyling `.void-*` internals instead of setting public variables, `!important`.

## In your editor and CI

Apps that already run ESLint can use the same rules as a plugin. They're parser-agnostic, so any parser that reads your files works:

```js
// eslint.config.js
import voidPlugin from '@void-ds/lint/eslint';
export default [voidPlugin.configs.recommended];
```

For app CSS, extend the Stylelint config:

```json
{ "extends": ["@void-ds/lint/stylelint-app"] }
```

`LOAD_CSS_ONCE` across files and `PROVIDERS_AT_ROOT` need the whole app, so only `void-ds check` runs them. In CI, `void-ds check --format sarif > void.sarif` feeds GitHub code scanning.

## In your agent

The post-edit hook runs the check on the file an agent just edited, reports only findings on lines it changed, and caps the output at 20 lines, so the feedback loop costs little. For Claude Code:

```json
{ "hooks": { "PostToolUse": [{ "matcher": "Edit|Write|MultiEdit", "hooks": [{ "type": "command", "command": "npx void-ds check --hook" }] }] } }
```

The hook also understands Codex `apply_patch` payloads. Codex hooks are experimental and load only in trusted projects.

## At runtime

Some problems only show up in the rendered page. `<VoidAudit />` logs them in development with the same rule IDs: colour literals in inline styles (including ones that arrive through spread props), two solid buttons in one landmark, buttons and dialogs without an accessible name. It renders nothing and does nothing in production builds.

```tsx
import { VoidAudit } from '@void-ds/react';

<VoidThemeProvider>
  <App />
  <VoidAudit />
</VoidThemeProvider>
```

## When a rule is wrong for the case

Silence one finding with a reason, and say why in review:

```tsx
{/* eslint-disable-next-line void/import-not-reimplement -- avatar trigger needs an unstyled button */}
```

In CSS, use `/* stylelint-disable-next-line void/no-fork-component-css -- reason */`. A specimen file, such as a page that shows every button size, can disable a rule for the whole file with `/* eslint-disable void/one-primary-per-view -- specimen */`.
