---
name: void-ds-consume
description: Use Void DS in an app — install, load the CSS, theme with brands/modes, pick the right component, customise without forking. Use whenever a project depends on @void-ds/react, @void-ds/elements, @void-ds/css or @void-ds/tokens.
---

# Using Void DS

## Setup

```sh
bun add @void-ds/react @void-ds/css      # React (Radix underneath)
bun add @void-ds/elements @void-ds/css   # or framework-free custom elements
```

```tsx
import '@void-ds/css';                                   // once, at the root (ID: LOAD_CSS_ONCE)
import { VoidThemeProvider, TooltipProvider, ToastProvider } from '@void-ds/react';

<VoidThemeProvider defaultBrand="signal" defaultMode="system">
  <TooltipProvider><ToastProvider>{app}</ToastProvider></TooltipProvider>
</VoidThemeProvider>
```

Inline `@void-ds/tokens/theme-script` (or `import { themeScript } from '@void-ds/tokens'`) in `<head>` so a persisted theme paints first (ID: THEME_SCRIPT).

## Theming

- Brands: `signal` (default), `neon`, `editorial`. Modes: `light`, `dark` (default follows the OS).
- Switch with attributes only: `data-void-brand` / `data-void-mode` on `<html>` or any subtree (ID: THEME_VIA_ATTRIBUTES). In React, `<ThemeScope brand="editorial" mode="light">` for a nested region, so its overlays match (ID: PORTAL_SCOPE).
- Your own brand: `bunx @void-ds/tokens brand init acme --from signal`, edit hue/chroma and roles, `bunx @void-ds/tokens build --brand acme.tokens.json`, load `acme.css` after the core CSS. The contrast gate must pass (ID: CONTRAST_GATE).

## Choosing components

| Need | Use |
|---|---|
| Primary action | `<Button>` once per view (ID: PRIMARY_ONCE); others `variant="secondary"`; toolbars `variant="ghost" tone="neutral"` |
| Icon-only action | `<IconButton aria-label="…">` (ID: ICON_BUTTON_LABEL) |
| Destructive action | `<AlertDialog>` + `<Button variant="danger">Delete deck</Button>` (ID: DESTRUCTIVE_CONFIRM) |
| Status label | `<Badge tone="success">` — tone, never colour (ID: USE_TONE_NOT_COLOR) |
| Form control | `<Field><Label/><Input/><FieldError/></Field>` (ID: FIELD_WIRING) |
| 2–4 exclusive options | `<RadioGroup>` (`<Choice variant="card">` for described options); 5+ → `<Select>` |
| Immediate on/off | `<Switch>`; deferred → `<Checkbox>` |
| Actions on an object | `<DropdownMenu>` |
| Inline result feedback | `useToast()`; persistent page message → `<Alert>` |
| Long-form content (Markdown/CMS) | `<Prose asChild><article>` |
| Page sections / views | `<Tabs>`; page navigation → `<Nav>` + `<NavLink active>` |

## Customising

- Per instance: `style={{ '--void-button-bg': 'var(--void-sys-color-secondary)' } satisfies VoidCSSVars<'button'>}` (ID: OVERRIDE_VIA_COMP_VAR).
- App-wide: unlayered CSS on `.void-*` classes or `--void-sys-*` tokens. Void CSS is layered, so you never need `!important` (ID: NO_IMPORTANT).
- Never set `--_void-*` (ID: NO_PRIVATE_VARS) or write colour literals (ID: NO_RAW_COLOR).

## Reference

`DESIGN.md` (repo root) · `@void-ds/react/manifest` · `@void-ds/elements/manifest` (custom-elements.json) · `@void-ds/tokens/manifest`.
