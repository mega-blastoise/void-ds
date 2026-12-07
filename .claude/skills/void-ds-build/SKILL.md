---
name: void-ds-build
description: Build or change UI in an app that uses Void DS (@void-ds/react, @void-ds/elements or @void-ds/css). Use for any new screen, form, dialog, table or component change in such an app. Not for editing Void DS itself (void-ds-contribute).
---

# Build UI with Void DS

Work **pattern-first**: find the recipe, compose real components, validate, then report.

## 1. Find what exists

With the Void DS MCP server (`void_*` tools):
1. `void_overview` once per task: brands, setup, the top rules.
2. `void_search` with the screen's purpose ("confirm before deleting", "settings page", "empty list"). Prefer a **pattern** hit: `void_pattern <id>` returns working React (or `variant: "html"`).
3. `void_component <Name>` for every component you use: props and their values, composition, keyboard, when *not* to use it. Never invent a prop or a value.
4. Colours: `void_choose_token "error text on a card"`; spacing and sizes: `void_tokens`.

Without MCP: read `DESIGN.md`, `node_modules/@void-ds/react/README.agent.md` and `@void-ds/react/manifest`, or the docs' `/llms.txt`.

## 2. Set up once

```tsx
import '@void-ds/css';  // once, at the app entry (ID: LOAD_CSS_ONCE)
import { VoidThemeProvider, TooltipProvider, ToastProvider } from '@void-ds/react';

<VoidThemeProvider defaultBrand="signal" defaultMode="system">
  <TooltipProvider><ToastProvider>{app}</ToastProvider></TooltipProvider>
</VoidThemeProvider>
```

Don't paint the page yourself: `@void-ds/css` gives the themed root (and any element with `data-void-mode`) the `surface-0` background and the theme's text colour. If the app replaces that background, keep something behind the text, or dark mode puts light text on white.

Providers render once, at the root (ID: PROVIDERS_AT_ROOT). Theme with `data-void-brand` / `data-void-mode` attributes or `<ThemeScope>`, never with class toggles (ID: THEME_VIA_ATTRIBUTES).

## 3. Compose

| Need | Use |
|---|---|
| The page's main action | `Button`, once per view (ID: PRIMARY_ONCE); others `variant="secondary"` or `ghost` |
| Icon-only action | `IconButton aria-label="…"` (ID: ICON_BUTTON_LABEL) |
| Custom trigger (avatar, tile) | `UnstyledButton` inside the trigger's `asChild` |
| Irreversible action | `AlertDialog` + `Button variant="danger"` naming the object (ID: DESTRUCTIVE_CONFIRM) |
| Form control | `Field` > `Label` + `Input`/`Select` + `FieldError` (ID: FIELD_WIRING) |
| Status | `Badge`/`Alert` with `tone`, never a colour (ID: USE_TONE_NOT_COLOR) |
| Records | `Table`; nothing yet → `EmptyState`; loading → `Skeleton` |
| App frame | `AppShell` + vertical `Nav` |
| Layout | `Stack`, `Grid`, `Container` with `gap` (ID: NO_RAW_SPACING) |

Customise through component variables (`--void-button-bg`) or sys tokens in **unlayered** CSS (ID: OVERRIDE_VIA_COMP_VAR). Never write hex/rgb colours (ID: NO_RAW_COLOR), `!important` (ID: NO_IMPORTANT) or `--_void-*` private variables (ID: NO_PRIVATE_VARS). Import components; never rebuild one from raw elements or copied `void-*` classes (ID: IMPORT_NOT_REIMPLEMENT).

Copy: labels start with a verb ("Save changes", not "OK") (ID: LABEL_VERB_FIRST); errors say how to fix it (ID: ERROR_SAYS_FIX).

## 4. Verify before you finish (the loop)

```
draft → void_validate → fix → void_preview → fix → preview again → done
```

1. `void_validate` on each file you wrote (same engine as CI), or `npx void-ds check <paths>` / `--changed`. `--fix` applies the safe fixes. Fix every **error**; explain any warning you keep.
2. `void_preview` the screen: pass the component (TSX, export it) or the HTML, and the brand and mode the app uses. It renders with the real packages in headless Chrome and checks that theme **plus one other brand in the other mode**, because a hard-coded value that looks right in Signal light is the most common failure. It returns axe violations (contrast included), colours no token explains, runtime errors and a screenshot.
3. Fix everything it reports and preview again, until it says **Clean**. Look at the screenshot: does it match what was asked?

No MCP, or no Chrome on the machine (`void_preview` says so)? Run `npx void-ds check` and say in the report that the visual check didn't run.

## 5. Report

List the patterns and components used, anything you had to hand-build because Void DS lacks it (a **gap**: say so plainly, don't invent a component), and the result of validate and preview.
