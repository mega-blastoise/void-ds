# @void-ds/css

Framework-free component CSS for Void DS. Everything sits in cascade layers, is driven by CSS variables, and takes its variants from data attributes. The same stylesheet styles `@void-ds/react`, `@void-ds/elements` and hand-written HTML (SPEC §6).

```css
@import "@void-ds/css";                    /* tokens (all brands) + reset + base + every component */
```

Or load granularly, after `@void-ds/tokens/css`:

```css
@import "@void-ds/tokens/css";
@import "@void-ds/css/base.css";
@import "@void-ds/css/components/button.css";
@import "@void-ds/css/components/dialog.css";
```

```html
<button class="void-button" data-variant="secondary" data-size="sm">Duplicate</button>
<span class="void-badge" data-tone="success">Legal</span>
```

## Conventions

- **Layers:** `void.reset, void.tokens, void.themes, void.base, void.components, void.utilities`. Your unlayered CSS always wins.
- **Classes:** `.void-{block}` and `.void-{block}__{part}`.
- **Attributes:** variant, size, tone and shape are `data-*`. Behavior state uses Radix's attributes (`data-state`, `data-disabled`, `data-highlighted`, `data-orientation`).
- **Customizing a component:** set its public variables, e.g. `.promo .void-button { --void-button-bg: … }`. Hover, active and focus use private `--_void-*` variables, so your overrides never break them.
- **Lint:** `bun run lint` uses Stylelint with `@void-ds/lint`. `bun run check` verifies that every `var(--void-*)` resolves to a token or a declared component variable.

## Sources

- `src/components/*.css`: one file per component, listed in cascade order in `src/components.txt`.
- `src/reset.css`, `src/base.css`.
- `src/index.css`: the bundle entry.

`build.ts` inlines the `@import` graph verbatim into `dist/`. It does not use Bun's CSS bundler, which lowers `light-dark()` in a way that breaks nested `data-void-mode`.
