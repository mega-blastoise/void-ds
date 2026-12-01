// Rules v2 (SPEC-AGENTIC §3.2). Stable IDs: add, never renumber or reuse.
// Rendered into DESIGN.md, README.agent.md slices, the docs Rules page, the
// steering snippet (by `steering` rank) and, from A2, lint messages.
import type { Rule } from './types';

const A2 = 'A2'; // checks specified here, implemented by eslint-plugin-void in phase A2

export const RULES: Rule[] = [
  // ── v0 rules, migrated (ALWAYS→MUST, NEVER→MUST_NOT, PREFER→SHOULD) ─────────
  {
    id: 'LOAD_CSS_ONCE', level: 'MUST', scope: ['app'], since: '0.0.0', steering: 1,
    text: 'Load `@void-ds/css` once at the app root (or `@void-ds/tokens/css` + granular `@void-ds/css/components/*`); components never import CSS.',
    rationale: 'One cascade-layered stylesheet keeps layer order intact and lets React and elements share it.',
    checks: [{ kind: 'eslint', rule: 'void/load-css-once', phase: A2 }],
    fix: "Add `import '@void-ds/css'` to the app entry and remove per-component CSS imports.",
    examples: [{ bad: "import '@void-ds/css/components/button.css' // inside Button usage", good: "import '@void-ds/css' // app entry, once" }],
  },
  {
    id: 'NO_RAW_COLOR', level: 'MUST_NOT', scope: ['app', 'component-css'], since: '0.0.0', steering: 2,
    text: 'Write colour literals (hex, rgb(), oklch()) in app or component CSS; use `--void-sys-color-*` roles.',
    rationale: 'Literals are right in one brand × mode and wrong in the other five.',
    checks: [{ kind: 'stylelint', rule: 'color-no-hex' }, { kind: 'eslint', rule: 'void/no-raw-color', phase: A2 }],
    fix: 'Replace the literal with the sys role for its purpose (ask `void_choose_token`).',
    examples: [{ bad: "style={{ color: '#55585f' }}", good: "style={{ color: 'var(--void-sys-color-text-muted)' }}" }],
    decisions: ['0005'],
  },
  {
    id: 'USE_TONE_NOT_COLOR', level: 'MUST', scope: ['app'], since: '0.0.0', steering: 3,
    text: 'Express status with `tone` / `data-tone` (info, success, warning, danger), not by picking colours.',
    rationale: 'Tones carry seven contrast-checked slots per brand and mode; a picked colour carries none.',
    checks: [{ kind: 'eslint', rule: 'void/tone-not-color', phase: A2 }],
    fix: 'Use `<Badge tone="success">` / `data-tone="success"` instead of colouring the element.',
    examples: [{ bad: "<Badge style={{ background: 'var(--void-sys-color-success)' }}>Live</Badge>", good: '<Badge tone="success">Live</Badge>' }],
  },
  {
    id: 'OVERRIDE_VIA_COMP_VAR', level: 'SHOULD', scope: ['app'], since: '0.0.0',
    text: 'Customise one component by setting its public variables (`--void-button-bg`, `style={{ … } satisfies VoidCSSVars<"button">}`) in unlayered CSS; never fork the stylesheet.',
    rationale: 'Public component variables are the supported override surface and survive refactors of internal selectors.',
    checks: [{ kind: 'gate', command: 'bun run check:refs' }],
    examples: [{ bad: '.checkout .void-button { border-radius: 999px }', good: '.checkout { --void-button-radius: 999px }' }],
  },
  {
    id: 'OVERRIDE_SYS_NOT_REF', level: 'MUST', scope: ['brand', 'tokens'], since: '0.0.0', steering: 6,
    text: 'Re-theme by overriding `--void-sys-*` tokens (or building a brand with `bunx @void-ds/tokens brand init`); never edit `--void-ref-*`.',
    rationale: 'Ref ramps are brand-scoped primitives; the contrast gate only guarantees sys roles.',
    checks: [{ kind: 'gate', command: 'bun run check:refs' }, { kind: 'stylelint', rule: 'void/no-ref-override', phase: A2 }],
    examples: [{ bad: ':root { --void-ref-color-azure-600: #0050ff }', good: '[data-void-brand="acme"] { --void-sys-color-accent: … } /* via brand build */' }],
    decisions: ['0005'],
  },
  {
    id: 'NO_PRIVATE_VARS', level: 'MUST_NOT', scope: ['app'], since: '0.0.0',
    text: 'Set `--_void-*` private state variables; they are owned by @void-ds/css (hover/active/focus).',
    rationale: 'Private vars are registered with inherits:false and rewritten by state rules; setting them breaks states.',
    checks: [{ kind: 'gate', command: 'bun run check:refs' }, { kind: 'eslint', rule: 'void/no-private-vars', phase: A2 }],
    examples: [{ bad: '.cta { --_void-button-bg: red }', good: '.cta { --void-button-bg: var(--void-sys-color-danger) }' }],
  },
  {
    id: 'NO_IMPORTANT', level: 'MUST_NOT', scope: ['app', 'component-css'], since: '0.0.0',
    text: 'Use `!important` against Void DS: all Void rules are in cascade layers, so unlayered CSS already wins.',
    rationale: 'Layers make specificity wars unnecessary; !important inverts layer order and is hard to undo.',
    checks: [{ kind: 'stylelint', rule: 'declaration-no-important' }],
    examples: [{ bad: '.x { color: red !important }', good: '.x { color: var(--void-sys-color-danger) }' }],
    decisions: ['0002'],
  },
  {
    id: 'THEME_VIA_ATTRIBUTES', level: 'MUST', scope: ['app'], since: '0.0.0', steering: 4,
    text: 'Switch brand/mode with `data-void-brand` / `data-void-mode` (VoidThemeProvider, ThemeScope or `<void-theme-switcher>`); never swap stylesheets.',
    rationale: 'Every brand and mode is in one stylesheet; attributes nest per subtree, stylesheets do not.',
    checks: [{ kind: 'judgement' }],
    examples: [{ bad: '<link href={dark ? "dark.css" : "light.css"}>', good: '<html data-void-mode="dark">' }],
  },
  {
    id: 'THEME_SCRIPT', level: 'MUST', scope: ['app'], since: '0.0.0',
    text: 'Inline `@void-ds/tokens/theme-script` in `<head>` when the theme is persisted, so the first paint is already themed.',
    rationale: 'Without it a persisted dark/brand choice flashes the default theme on load.',
    checks: [{ kind: 'judgement' }],
    examples: [{ bad: 'Theme applied in useEffect only', good: '<script dangerouslySetInnerHTML={{ __html: themeScript }} /> in <head>' }],
  },
  {
    id: 'PORTAL_SCOPE', level: 'MUST', scope: ['app'], since: '0.0.0',
    text: 'Wrap nested themed regions in `<ThemeScope>` so portalled overlays (Dialog, Select, Menu, Tooltip, Toast) match them.',
    rationale: 'Portals render at <body>; ThemeScope re-applies the subtree theme to them.',
    checks: [{ kind: 'judgement' }],
    examples: [{ bad: '<div data-void-mode="dark"><Select …/></div>', good: '<ThemeScope mode="dark"><Select …/></ThemeScope>' }],
  },
  {
    id: 'FIELD_WIRING', level: 'MUST', scope: ['app', 'a11y'], since: '0.0.0', steering: 7,
    text: 'Put form controls inside `<Field>` with a `<Label>`; FieldDescription/FieldHint/FieldError are wired to the control automatically.',
    rationale: 'Field generates ids, aria-describedby and aria-invalid; hand wiring drifts.',
    checks: [{ kind: 'eslint', rule: 'void/field-wiring', phase: A2 }, { kind: 'axe', rule: 'label' }],
    examples: [{ bad: '<label>Name</label><Input />', good: '<Field><Label>Name</Label><Input /></Field>' }],
  },
  {
    id: 'ICON_BUTTON_LABEL', level: 'MUST', scope: ['app', 'a11y'], since: '0.0.0',
    text: 'Give icon-only buttons an `aria-label` (`<IconButton>` requires it).',
    rationale: 'An icon has no accessible name.',
    checks: [{ kind: 'eslint', rule: 'void/icon-button-label', phase: A2 }, { kind: 'axe', rule: 'button-name' }],
    examples: [{ bad: '<Button iconOnly><TrashIcon /></Button>', good: '<IconButton aria-label="Delete"><TrashIcon /></IconButton>' }],
  },
  {
    id: 'PRIMARY_ONCE', level: 'SHOULD', scope: ['app'], since: '0.0.0', steering: 9,
    text: 'One solid (primary) button per view; use `secondary` for the rest and `ghost` in toolbars and menus.',
    rationale: 'Two primaries means no primary.',
    checks: [{ kind: 'eslint', rule: 'void/one-primary-per-view', phase: A2 }],
    examples: [{ bad: '<Button>Save</Button><Button>Publish</Button>', good: '<Button variant="secondary">Save draft</Button><Button>Publish</Button>' }],
  },
  {
    id: 'DESTRUCTIVE_CONFIRM', level: 'MUST', scope: ['app'], since: '0.0.0',
    text: 'Confirm destructive actions with AlertDialog and a named action ("Delete project"), using `variant="danger"`.',
    rationale: 'Irreversible actions need a deliberate second step that says exactly what will happen.',
    checks: [{ kind: 'judgement' }],
    examples: [{ bad: '<Button variant="danger" onClick={remove}>OK</Button>', good: '<AlertDialogAction asChild><Button variant="danger">Delete project</Button></AlertDialogAction>' }],
  },
  {
    id: 'CONTRAST_GATE', level: 'MUST_NOT', scope: ['brand', 'tokens'], since: '0.0.0',
    text: 'Ship a brand or palette change that fails the contrast gate (`bun run build` in @void-ds/tokens, or `bunx @void-ds/tokens check --brand`).',
    rationale: 'Twenty-three pairs per brand × mode are the accessibility floor of every component.',
    checks: [{ kind: 'gate', command: 'bun run check:contrast' }],
    examples: [{ bad: 'Lighten accent until it "pops" and skip the build', good: 'Adjust the role, rebuild, keep 23/23 in both modes' }],
    decisions: ['0001'],
  },

  // ── v2 rules (SPEC-AGENTIC §3.2) ─────────────────────────────────────────
  {
    id: 'IMPORT_NOT_REIMPLEMENT', level: 'MUST_NOT', scope: ['app'], since: '0.1.0', steering: 0,
    text: 'Re-create a Void component with raw elements or copied `void-*` classes; import it from @void-ds/react (or use the custom element).',
    rationale: 'Re-implementations lose behaviour (focus, keyboard, ARIA) and drift from the CSS contract.',
    checks: [{ kind: 'eslint', rule: 'void/import-not-reimplement', phase: A2 }],
    fix: 'Replace the element with the Void component named in the message.',
    examples: [{ bad: '<button className="void-button" data-variant="secondary">Save</button>', good: '<Button variant="secondary">Save</Button>' }],
    decisions: ['0006'],
  },
  {
    id: 'NO_RAW_SPACING', level: 'SHOULD_NOT', scope: ['app'], since: '0.1.0', steering: 8,
    text: 'Use px/rem literals for gap, padding or margin; use `Stack`/`Grid` gaps or `--void-sys-space-*`.',
    rationale: 'The space scale keeps rhythm consistent across brands (Editorial loosens it).',
    checks: [{ kind: 'eslint', rule: 'void/no-raw-spacing', phase: A2 }, { kind: 'stylelint', rule: 'void/no-raw-spacing', phase: A2 }],
    examples: [{ bad: "style={{ display: 'flex', gap: 12 }}", good: '<Stack direction="row" gap={3}>' }],
  },
  {
    id: 'TOKEN_ROLE_MATCH', level: 'MUST_NOT', scope: ['app'], since: '0.1.0', steering: 5,
    text: 'Use a colour role for a purpose it was not made for (status roles for decoration, accent for errors, surface roles for text).',
    rationale: 'Roles are contrast-checked as pairs; borrowing one breaks the pairing and the meaning.',
    checks: [{ kind: 'eslint', rule: 'void/token-role-match', phase: A2 }],
    examples: [{ bad: "color: 'var(--void-sys-color-success)' // brand highlight", good: "color: 'var(--void-sys-color-accent)'" }],
  },
  {
    id: 'ONE_PRIMARY_PER_VIEW', level: 'SHOULD', scope: ['app'], since: '0.1.0', deprecated: 'Duplicate of PRIMARY_ONCE; kept so the ID is never reused.',
    text: 'See PRIMARY_ONCE.',
    rationale: 'Proposed in SPEC-AGENTIC §3.2 before PRIMARY_ONCE was found to cover it.',
    checks: [{ kind: 'judgement' }],
    examples: [],
  },
  {
    id: 'DIALOG_HAS_TITLE', level: 'MUST', scope: ['app', 'a11y'], since: '0.1.0',
    text: 'Give every Dialog and AlertDialog a `DialogTitle` / `AlertDialogTitle` (visually hidden if the design has none).',
    rationale: 'The title is the dialog’s accessible name; Radix warns without it.',
    checks: [{ kind: 'eslint', rule: 'void/dialog-has-title', phase: A2 }, { kind: 'axe', rule: 'aria-dialog-name' }],
    examples: [{ bad: '<DialogContent><p>Saved</p></DialogContent>', good: '<DialogContent><DialogTitle>Saved</DialogTitle>…</DialogContent>' }],
  },
  {
    id: 'LABEL_VERB_FIRST', level: 'SHOULD', scope: ['content'], since: '0.1.0',
    text: 'Write button and menu-item labels verb-first in sentence case, naming the object when it is ambiguous ("Delete project", not "OK").',
    rationale: 'Labels are read out of context by screen readers and scanned by everyone else.',
    checks: [{ kind: 'eslint', rule: 'void/label-verb-first', phase: A2 }],
    examples: [{ bad: '<Button>OK</Button>', good: '<Button>Save changes</Button>' }],
  },
  {
    id: 'ERROR_SAYS_FIX', level: 'SHOULD', scope: ['content'], since: '0.1.0',
    text: 'Write error messages that say what happened and how to fix it, next to the thing that failed.',
    rationale: '"Invalid input" makes the user guess; "Use lowercase letters and dashes" does not.',
    checks: [{ kind: 'judgement' }],
    examples: [{ bad: '<FieldError>Invalid</FieldError>', good: '<FieldError>Use lowercase letters, numbers and dashes.</FieldError>' }],
  },
  {
    id: 'PROVIDERS_AT_ROOT', level: 'MUST', scope: ['app'], since: '0.1.0',
    text: 'Render `ToastProvider` and `TooltipProvider` (and `VoidThemeProvider` if used) once near the app root, above every consumer.',
    rationale: '`useToast()` and Tooltip throw or misbehave without their provider.',
    checks: [{ kind: 'eslint', rule: 'void/providers-at-root', phase: A2 }],
    examples: [{ bad: 'useToast() in a page with no ToastProvider above it', good: '<ToastProvider><TooltipProvider>{app}</TooltipProvider></ToastProvider>' }],
  },
];

export const ruleById = new Map(RULES.map((r) => [r.id, r]));
/** Active rules, for renderers (deprecated ones keep their ID reserved). */
export const activeRules = (): Rule[] => RULES.filter((r) => !r.deprecated);
