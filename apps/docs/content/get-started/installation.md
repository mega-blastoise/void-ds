---
title: Installation
description: Add the packages, load one stylesheet, and render your first component.
eyebrow: Get started
order: 2
---

## Install

```bash
bun add @void-ds/react @void-ds/css @void-ds/tokens
# React 19 is a peer dependency
bun add react react-dom
```

> [!NOTE]
> Until the first npm release, use `"@void-ds/react": "workspace:*"` (and friends) inside the void-ds monorepo.

## Load the CSS once

Components never import CSS. Load the bundle once at the root of your app:

```tsx
import '@void-ds/css';
```

`@void-ds/css` includes the tokens for every brand. Prefer granular files? Each component is also published on its own, e.g. `@void-ds/css/components/button.css`.

## Prevent a theme flash

If users can pick a brand or mode, inline the theme script in `<head>` **before** any stylesheet. It restores the saved choice before first paint:

```tsx
import { themeScript } from '@void-ds/tokens';

<script dangerouslySetInnerHTML={{ __html: themeScript }} />
```

## Render something

```tsx
import { Button } from '@void-ds/react';

export function App() {
  return <Button>Hello, Void</Button>;
}
```

```demo
button/Variants
```

## Runtime targets

Every package ships built ESM only — `bun`, `node` and `browser` conditions plus `.d.ts` types. There is no TypeScript source in the published packages, so they work the same in Bun, Node and any bundler.

## Fonts

The brands use **Fira Sans**, **JetBrains Mono** and (Editorial) **Source Serif 4**. Load them however you like; this site uses Google Fonts. Fallbacks are part of each font stack.
