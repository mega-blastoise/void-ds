// Agent rules with stable IDs (SPEC §9.3, K3). Rendered into DESIGN.md, the
// README.agent.md slices and quoted by the skills. Add, never renumber.
export interface Rule { id: string; level: 'ALWAYS' | 'NEVER' | 'PREFER'; text: string }

export const RULES: Rule[] = [
  { id: 'LOAD_CSS_ONCE', level: 'ALWAYS', text: 'Load `@void-ds/css` once at the app root (or `@void-ds/tokens/css` + granular `@void-ds/css/components/*`). Components never import CSS.' },
  { id: 'NO_RAW_COLOR', level: 'NEVER', text: 'Write colour literals (hex, rgb(), oklch()) in app or component CSS; use `--void-sys-color-*` roles.' },
  { id: 'USE_TONE_NOT_COLOR', level: 'ALWAYS', text: 'Express status with `tone` / `data-tone` (info, success, warning, danger), not by picking colours.' },
  { id: 'OVERRIDE_VIA_COMP_VAR', level: 'PREFER', text: 'Customise one component by setting its public variables (`--void-button-bg`, `style={{ … } satisfies VoidCSSVars<"button">}`) in unlayered CSS; never fork the stylesheet.' },
  { id: 'OVERRIDE_SYS_NOT_REF', level: 'ALWAYS', text: 'Re-theme by overriding `--void-sys-*` tokens (or building a brand with `bunx @void-ds/tokens brand init`); never edit `--void-ref-*`.' },
  { id: 'NO_PRIVATE_VARS', level: 'NEVER', text: 'Set `--_void-*` private state variables; they are owned by @void-ds/css (hover/active/focus).' },
  { id: 'NO_IMPORTANT', level: 'NEVER', text: 'Use `!important` against Void DS: all Void rules are in cascade layers, so unlayered CSS already wins.' },
  { id: 'THEME_VIA_ATTRIBUTES', level: 'ALWAYS', text: 'Switch brand/mode with `data-void-brand` / `data-void-mode` (VoidThemeProvider, ThemeScope or `<void-theme-switcher>`); never swap stylesheets.' },
  { id: 'THEME_SCRIPT', level: 'ALWAYS', text: 'Inline `@void-ds/tokens/theme-script` in `<head>` when the theme is persisted, so the first paint is already themed.' },
  { id: 'PORTAL_SCOPE', level: 'ALWAYS', text: 'Wrap nested themed regions in `<ThemeScope>` so portalled overlays (Dialog, Select, Menu, Tooltip, Toast) match them.' },
  { id: 'FIELD_WIRING', level: 'ALWAYS', text: 'Put form controls inside `<Field>` with a `<Label>`; FieldDescription/FieldHint/FieldError are wired to the control automatically.' },
  { id: 'ICON_BUTTON_LABEL', level: 'ALWAYS', text: 'Give icon-only buttons an `aria-label` (`<IconButton>` requires it).' },
  { id: 'PRIMARY_ONCE', level: 'PREFER', text: 'One solid (primary) button per view; use `secondary` for the rest and `ghost` in toolbars and menus.' },
  { id: 'DESTRUCTIVE_CONFIRM', level: 'ALWAYS', text: 'Confirm destructive actions with AlertDialog and a named action ("Delete deck"), using `variant="danger"`.' },
  { id: 'CONTRAST_GATE', level: 'NEVER', text: 'Ship a brand or palette change that fails the contrast gate (`bun run build` in @void-ds/tokens, or `bunx @void-ds/tokens check --brand`).' },
];
