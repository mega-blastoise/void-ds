## Void DS

This app's UI uses **Void DS** (`@void-ds/react`, `@void-ds/elements`, `@void-ds/css`). Build with its components and tokens; don't hand-roll UI it already has.

- Load `@void-ds/css` once at the entry and paint the page (`body { background: var(--void-sys-color-surface-0) }`). Theme with `data-void-brand` (signal, neon, editorial) and `data-void-mode` (light, dark), or `VoidThemeProvider` / `ThemeScope`.
- Before building UI, call the Void DS MCP tools: `void_search` (what exists for this need), `void_pattern` (screen recipes), `void_component` (props, composition, a11y), `void_choose_token` (colour roles). Without MCP, load the `void-ds-build` skill or read DESIGN.md.
- Before finishing, run `void_validate` (or `npx void-ds check --changed`) and fix every error, then `void_preview` the screen and fix what it reports (axe, untokened colours) in your theme and the contrasting one. Say so when Void DS lacks something; don't invent components or props.

Rules (IDs appear in check output):
- **MUST NOT** Re-create a Void component with raw elements or copied `void-*` classes; import it from @void-ds/react (or use the custom element). (IMPORT_NOT_REIMPLEMENT)
- **MUST** Load `@void-ds/css` once at the app root (or `@void-ds/tokens/css` + granular `@void-ds/css/components/*`); components never import CSS. (LOAD_CSS_ONCE)
- **MUST NOT** Write colour literals (hex, rgb(), oklch()) in app or component CSS; use `--void-sys-color-*` roles. (NO_RAW_COLOR)
- **MUST** Reference only `--void-*` tokens and component variables that exist; never invent a name. (KNOWN_TOKENS)
- **MUST** Pass only the prop values the component manifest lists (`variant`, `tone`, `size`, `gap`…). (MANIFEST_PROPS)
- **MUST** Express status with `tone` / `data-tone` (info, success, warning, danger), not by picking colours. (USE_TONE_NOT_COLOR)
- **MUST** Switch brand/mode with `data-void-brand` / `data-void-mode` (VoidThemeProvider, ThemeScope or `<void-theme-switcher>`); never swap stylesheets. (THEME_VIA_ATTRIBUTES)
- **MUST NOT** Use a colour role for a purpose it was not made for (status roles for decoration, accent for errors, surface roles for text). (TOKEN_ROLE_MATCH)
- **MUST** Re-theme by overriding `--void-sys-*` tokens (or building a brand with `bunx @void-ds/tokens brand init`); never edit `--void-ref-*`. (OVERRIDE_SYS_NOT_REF)
- **MUST** Put form controls inside `<Field>` with a `<Label>`; FieldDescription/FieldHint/FieldError are wired to the control automatically. (FIELD_WIRING)
