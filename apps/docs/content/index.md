---
title: One system, every surface
eyebrow: Void DS
description: Tokens, framework-free CSS, React components on Radix and light-DOM web components — three brands, two modes, and a contrast gate that won't let a palette ship below WCAG AA.
primary: Get started|/get-started/introduction/
secondary: Browse components|/components/button/
hero: home/Brands
layout: home
---

## What's in the box

| Package | What it gives you |
|---|---|
| `@void-ds/tokens` | W3C design tokens built with Style Dictionary: CSS variables for every brand × mode, typed JS, JSON, resolved hex and a pre-paint theme script. |
| `@void-ds/css` | Every component as plain CSS in cascade layers. No CSS modules, no runtime, no build step. |
| `@void-ds/react` | 39 React components on Radix primitives that render the CSS above. |
| `@void-ds/elements` | Light-DOM custom elements that emit the **same markup** as the React components. |

## Built on three rules

1. **Tokens are the contract.** Brands override `--void-sys-*` roles and nothing else, so a new brand never forks a component.
2. **The cascade is the API.** Variants are data attributes, state comes from Radix, and your unlayered CSS always wins.
3. **Contrast is a build step.** Twenty-three foreground/background pairs are checked for every brand in both modes. A failing pair fails the build.

> [!TIP]
> This site is built with Void DS. Every page is a Markdown file rendered into `@void-ds/react` components — switch the brand or mode in the header and the whole site follows.
