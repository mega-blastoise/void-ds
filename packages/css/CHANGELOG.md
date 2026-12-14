# @void-ds/css

## 0.1.1

### Patch Changes

- 4967ba0: Fix installing from npm: 0.1.0 of `@void-ds/css`, `@void-ds/mcp`, `@void-ds/agent` and `@void-ds/prev` was published with `workspace:*` dependency ranges, which npm can't resolve. Every internal dependency now names a real version. Use 0.1.1 or later.
- @void-ds/tokens@0.1.1

## 0.1.0

### Minor Changes

- 714e010: `base.css` now paints the page: the outermost themed element (usually `<html>`) and every element that sets `data-void-mode` get `background-color: var(--void-sys-color-surface-0)`, so text and the surface behind it always come from the same theme. Dark mode no longer puts light text on the browser's white canvas. Mode-only scopes also recompute text colour instead of inheriting the parent mode's. The rules have zero specificity in the `void.base` layer, so any background an app sets still wins; `html { background: none }` opts out. Brand-only nested scopes stay transparent.
- b9fbf04: @void-ds/css: initial release of the component stylesheet (29 components across T1–T4, reset, base), cascade-layered, with granular per-component files. @void-ds/tokens: add `--void-sys-color-white`, `--void-sys-color-black` and `--void-sys-shadow-thumb`.
- 6a16c0a: Gap components from the A0 patterns. New: `Table` (header/body/footer/caption, sortable headers with `aria-sort`, selected rows, `size`, `striped`, `interactive`, `variant="surface"`, `TableEmpty`), `EmptyState` (icon, title with `level`, description, actions; `plain`/`dashed`/`surface`, three sizes), `Skeleton` and `SkeletonText` (text/rect/circle, or wrap real content with `loading`), `AppShell` (sidebar, header, main landmarks; stacks under 40rem of its own width) and `UnstyledButton` (a real button for custom triggers such as an avatar). `Nav` links gain `--void-nav-font-size`, `--void-nav-font-weight` and `--void-nav-min-height`. Prose no longer resizes `Heading` components placed inside it. `void/import-not-reimplement` now flags a raw `<table>` and suggests `UnstyledButton` for custom triggers. The empty-state, loading-states, table-toolbar and app-shell patterns use the new components and no longer list gaps.

### Patch Changes

- 2e09693: Ship generated README.agent.md slices in every package and the void-ds-consume skill as @void-ds/react/agent/SKILL.md. Fix @void-ds/react peer ranges (^19) and Node16 type resolution in @void-ds/elements declarations.
- 209a4ed: @void-ds/react: T1–T2 components (Button/IconButton/ButtonGroup, Link, Badge, Card, Stack/Grid/Container/Separator, Heading/Text/Code/Kbd/Pre, Prose, Spinner, VisuallyHidden, Field/Label/Fieldset, Input/Textarea/InputGroup, Select, Checkbox/RadioGroup/Choice, Switch), ThemeScope, icons, typed VoidCSSVars, component manifest. @void-ds/css: checkbox dash/check paths, radio-group layout, select content min-width.
- dff2b93: @void-ds/react: T3–T4 components (Dialog/AlertDialog, Popover, Tooltip, DropdownMenu, Toast + useToast, Tabs, Segmented, Accordion, Breadcrumb, Pagination + getPageRange, Nav/NavLink, Progress/ProgressField, Alert, Avatar/AvatarGroup, ScrollArea) and VoidThemeProvider/useVoidTheme/ThemeSwitcher; overlays follow the nearest ThemeScope. @void-ds/css: dialog overlay positioner, toast viewport and swipe states, accordion header reset, inset menu labels.
- 72b13fc: Ship an MIT LICENSE in every package and add `repository`, `homepage` and `bugs` fields. Docs links (lint rule help, SARIF, CLI help, schema `$id`s) now point at https://mega-blastoise.github.io/void-ds/. All `@void-ds/*` packages now release at one shared version.
- 26596eb: `void_preview`: render TSX or HTML with the real packages in local headless Chrome and get axe (contrast included), untokened colours, sys roles in use, validate findings and a screenshot for your brand × mode plus a contrasting one; an MCP Apps view at `ui://void-ds/preview`; the engine is exported as `@void-ds/mcp/preview`. The `void-ds-build` skill and the steering block now run validate → preview → fix and tell apps to paint the page background. Fix: the count on an active `NavLink` uses `text-muted` (it missed AA in Neon); the contrast gate checks that pair.
- Updated dependencies [2e09693]
- Updated dependencies [b9fbf04]
- Updated dependencies [72b13fc]
- Updated dependencies [5de7161]
- Updated dependencies [579a840]
- Updated dependencies [26596eb]
  - @void-ds/tokens@0.1.0
