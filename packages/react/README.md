# @void-ds/react

React 19 components for Void DS. They're thin, open-by-default wrappers over [Radix](https://www.radix-ui.com/primitives) primitives, styled entirely by `@void-ds/css` (SPEC §7).

```tsx
import '@void-ds/css'; // once, at your app root; components never import CSS
import { Button, Field, Label, Input, FieldError, ThemeScope } from '@void-ds/react';

<Field invalid={!valid}>
  <Label>Player ID</Label>
  <Input name="playerId" />
  <FieldError>Player IDs are 7 digits.</FieldError>
</Field>
<Button variant="secondary" size="sm">Duplicate</Button>
<ThemeScope brand="editorial" mode="light">{/* nested theme; portals follow it */}</ThemeScope>
```

## Contract (every component)

- Props extend the element's or Radix primitive's props. Rest props are spread, `className` is merged, and `ref` is a plain prop (React 19).
- `asChild` is available wherever polymorphism makes sense (Radix `Slot`).
- Variants are typed unions that map one-to-one to `data-*` attributes. Components emit no inline styles.
- Per-instance overrides: `style={{ '--void-button-bg': '…' } satisfies VoidCSSVars<'button'>}`. The type allows only that component's real variables.
- `'use client'` appears only on modules that need it (Radix-backed or context-reading). The build preserves modules so the directive stays where it belongs.
- Each component ships a `*.meta.ts`. Together they build `@void-ds/react/manifest` (`dist/void.manifest.json`, with a JSON Schema).

## Develop

```sh
bun run build      # dist/{bun,node,browser}, dist/types, manifest
bun test           # happy-dom + Testing Library + axe; test/dist.test.ts imports the BUILT package
bun run check      # every var(--void-*) in TS/TSX resolves
```

Stories live next to components (`*.stories.tsx`) and render in `apps/storybook`, which imports the built package.
