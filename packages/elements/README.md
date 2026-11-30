# @void-ds/elements

Light-DOM custom elements for Void DS, with no framework. They're styled by the same `@void-ds/css` as `@void-ds/react`, so theming and overrides work the same way (SPEC §8).

```html
<link rel="stylesheet" href="https://unpkg.com/@void-ds/css/dist/void.css">
<script type="module">import '@void-ds/elements';</script>   <!-- or '@void-ds/elements/button' -->

<void-button variant="secondary" size="sm">Duplicate</void-button>
<void-badge tone="success">Legal</void-badge>
<void-switch name="images" checked aria-label="Show images"></void-switch>
<void-tabs value="overview">
  <void-tab value="overview">Overview</void-tab><void-tab value="matchups">Matchups</void-tab>
  <void-tab-panel value="overview">…</void-tab-panel><void-tab-panel value="matchups">…</void-tab-panel>
</void-tabs>
<void-theme-switcher></void-theme-switcher>
```

| Element | Notes |
|---|---|
| `void-button` | Upgrades into a native `<button class="void-button">`, so keyboard handling and form submission stay native. |
| `void-badge`, `void-card`, `void-alert`, `void-spinner`, `void-separator`, `void-progress` | The host is the styled element. `void-alert` adds the tone icon. |
| `void-switch` | Form-associated (submits `value` when checked). Fires `change`. |
| `void-tabs` / `void-tab` / `void-tab-panel` | WAI-ARIA tabs: ← → Home End, automatic activation. Fires `change`. |
| `void-theme-switcher` | Sets `data-void-brand` / `data-void-mode` and persists them with the `@void-ds/tokens` theme-script key. |

Elements map attributes to the same `data-*` attributes React emits; `test/elements.test.ts` asserts structural parity with `renderToStaticMarkup`. Children that arrive after connection (from the streaming parser or a framework) are adopted. `custom-elements.json` is the Custom Elements Manifest, with attribute docs taken from the React component manifests.

Overlays (dialog, popover, tooltip, menu) are planned for v2, built on native `<dialog>`, `popover` and anchor positioning.
