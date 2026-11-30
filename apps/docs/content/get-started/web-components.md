---
title: Web components
description: Light-DOM custom elements that render the same markup — and take the same CSS — as the React components.
eyebrow: Get started
order: 4
---

`@void-ds/elements` is for places React isn't: server-rendered pages, CMS templates, other frameworks.

## Use

```html
<link rel="stylesheet" href="/node_modules/@void-ds/css/dist/void.css">
<script type="module">
  import '@void-ds/elements';
</script>

<void-button variant="secondary">Save draft</void-button>
<void-badge tone="success">Published</void-badge>
<void-switch name="notify" checked></void-switch>
```

Or import one element: `import '@void-ds/elements/button'`.

## Light DOM, same markup

The elements don't use shadow DOM. Each one maps its attributes to the same classes and `data-*` attributes the React component renders, so `@void-ds/css` styles both — and so do your overrides. A parity test renders both and compares the markup.

## Elements

| Element | Mirrors |
|---|---|
| `<void-button>` | Button |
| `<void-badge>` | Badge |
| `<void-card>` | Card |
| `<void-alert>` | Alert |
| `<void-spinner>` | Spinner |
| `<void-separator>` | Separator |
| `<void-progress>` | Progress |
| `<void-switch>` | Switch (form-associated) |
| `<void-tabs>`, `<void-tab>`, `<void-tab-panel>` | Tabs |
| `<void-theme-switcher>` | ThemeSwitcher |

> [!NOTE]
> A Custom Elements Manifest ships in the package (`custom-elements.json`) for editors and tooling.
