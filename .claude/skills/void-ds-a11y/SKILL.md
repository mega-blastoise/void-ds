---
name: void-ds-a11y
description: Accessibility audit of a screen built with Void DS — names, keyboard, focus, contrast, states. Use when asked to check accessibility, before shipping a new screen, or when an audit tool reports issues.
---

# Accessibility audit (Void DS screen)

## Automated

1. `npx void-ds check <paths>`: catches missing labels on icon buttons and fields, raw re-implementations of interactive components, and colour-only status.
2. In the running app (dev build), render `<VoidAudit />` once inside the providers: it reports unnamed controls, missing field wiring and other runtime findings in the console.
3. Contrast of custom colours: `void_contrast fg:… bg:…` in **both modes** and every brand the app ships.

## By hand, per screen

- **Names:** every button, link, input and icon-only control has an accessible name (ID: ICON_BUTTON_LABEL, FIELD_WIRING). Tables have a caption or `aria-label`.
- **Keyboard:** Tab reaches everything in visual order; no traps outside dialogs. For each Void component, compare against its keyboard map (`void_component <Name>` → Keyboard).
- **Focus:** the focus ring is visible on every interactive element, including custom triggers (`UnstyledButton`, never a clickable `div`).
- **Structure:** one `h1`; heading levels don't skip; landmarks (`AppShell` gives `aside`/`header`/`main`); a skip link to `#main`.
- **State:** loading regions set `aria-busy` with a label (`Skeleton` is hidden from assistive tech); errors are announced next to their field; toasts aren't the only record of an outcome.
- **Motion:** nothing essential depends on animation; Void honours `prefers-reduced-motion`.
- **Theme:** repeat the visual checks in dark mode and at 200% zoom.

## Report

Each issue: where, WCAG criterion, rule ID if any, the fix (name the Void component or prop). Blocking first.
