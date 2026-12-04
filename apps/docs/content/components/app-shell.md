---
title: App shell
description: The page frame of an app — sidebar, header and main.
eyebrow: Components · Navigation
---

## Basic

`AppShell` lays out `AppShellSidebar` (an `<aside>`), an optional `AppShellHeader` and `AppShellMain` (`<main id="main">`, the target for a skip link). By default it fills the viewport and the sidebar is sticky; `height="auto"` sizes it by content, as in this preview. Below 40rem of its own width, the sidebar stacks above main.

```demo
appshell/Basic
```

Render `VoidThemeProvider`, `TooltipProvider` and `ToastProvider` once, around the shell. `sidebar="end"` moves the sidebar to the other side; `sidebar="none"` drops it. See the [app shell pattern](/patterns/app-shell/).

## API

```api
AppShell
```
