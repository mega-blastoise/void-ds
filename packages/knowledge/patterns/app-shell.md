---
id: app-shell
title: App shell
intent: Give every page of an app the same navigation, account access and theme controls.
components: [AppShell, Nav, DropdownMenu, Avatar, UnstyledButton, Button]
rules: [THEME_VIA_ATTRIBUTES, PROVIDERS_AT_ROOT, PORTAL_SCOPE]
demo: patterns/AppShell
variants: [react, html]
gaps: []
order: 10
---

## Recipe

```demo
patterns/AppShell
```

## Guidance

- Render `VoidThemeProvider`, `TooltipProvider` and `ToastProvider` **once**, around the shell.
- The sidebar uses a vertical `Nav` with `NavHeading` groups. The active link sets `active` (which sets `aria-current="page"`).
- `AppShell` gives the frame: `AppShellSidebar`, `AppShellHeader` and `AppShellMain` (`<main id="main">` for the skip link). It stacks the sidebar above main on narrow screens.
- The account menu is a `DropdownMenu` triggered by `UnstyledButton` around an `Avatar`. Destructive or sign-out items go last.
- This docs site is built the same way. Look at its header and sidebar.
