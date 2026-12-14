# Void DS — Technical Specification

> Status: **DRAFT v0.1**, under review. Nothing past Phase 0 may be built until §11 Gate 0 is signed off.
> Date: 2026-11-23
> Source audit: `arcturus` (`@arcjr/*`) and `deckvault` (`@pokemon/*`). Both are **read-only**. This repo is purely additive.

---

## 1. Purpose

Void DS is a cross-project, **agent-operable** design system for React UIs (and, secondarily, framework-free web components). It turns the design foundations that already exist in arcturus and deckvault into one versioned, themeable source of truth, so a new project starts from installed packages instead of from scratch.

"Agentic" means three concrete things in this spec:

1. **Machine-readable contracts.** Every token and component ships structured metadata (`void.manifest.json`) that an agent can read instead of guessing.
2. **Generated docs.** `DESIGN.md` is generated from tokens and manifests, never hand-written. The audit found hand-written docs drifting from the code (A1).
3. **Enforced guardrails.** Lint and CI checks that an agent can run, and that fail loudly, keep generated code on-system: no raw colors, no dangling `var()` refs, no off-convention selectors.

## 2. Hard constraints (from the requester)

| # | Constraint |
|---|---|
| C1 | Name: **void ds**. npm scope `@void-ds/*` (see OQ-4). Repo: `~/dev/void-ds`. |
| C2 | deckvault and arcturus are read-only. No edits, no branches, no symlinks into them. |
| C3 | Pipeline: **tokens** (Style Dictionary + W3C DTCG) → CSS → **React** components → **web components**. |
| C4 | Each package is independently versioned and publishable, inside one **Turborepo** workspace in one git repo. **No submodules.** |
| C5 | **Storybook** + **Chromatic**. |
| C6 | **Radix UI** underpins interactive behavior. |
| C7 | **CSS custom properties** with a deliberate cascading naming convention. **No CSS Modules.** No CSS-in-JS. |
| C8 | Highly extensible and themeable. |
| C9 | **Bun**: Bun's native bundler (`Bun.build`), Bun as the runtime/package manager. Build outputs for **both node and bun** targets. |
| C10 | **Before building anything**, the implementor builds a lightweight HTML+CSS **stickersheet** and a **brand palette** page for alignment (Phase 0, gated). |

## 3. Audit findings

### 3.1 Keep: foundations worth promoting

| ID | Finding | Evidence | Disposition |
|---|---|---|---|
| K1 | Arcturus "UI Refactor V3" added a **primitive → semantic** token contract (`--p-*` → `--s-*`) using OKLCH, `light-dark()` and `color-mix()` for washes, rings and selection. It is the most mature token thinking across both repos. | `arcturus/apps/web/public/css/v2/redesign.css:10-75` | **Basis** of the Void DS token architecture (§5). |
| K2 | A Style Dictionary pipeline already exists, with a `void` prefix and a core/option split (core = primitives, option = semantic + component). | `arcturus/packages/void-tokens/{config.ts,tokens/}` | Port it, migrate it to DTCG format, and drop the unused iOS/Android outputs. |
| K3 | Agent rules use stable IDs (`**ALWAYS** … (ID: NO_CSS_IN_JS)`), plus a dedicated design-system agent and skills. | `arcturus/.claude/agents/void-design-system.md`, `.claude/skills/{design-system,component-composition}` | Keep the rule-ID format for the Void DS skills (§9). Update the agent's model pin (currently `claude-haiku-4.5`). |
| K4 | `DESIGN.md` uses token frontmatter plus an "Agent Prompt Guide". Agents can use this format well. | `arcturus/DESIGN.md` | Keep the format, but **generate** the file (§9.2). |
| K5 | Shared Bun build presets: `library` / `server` / `browser`, `concurrent_build`, and an output reporter. | `deckvault/packages/@build/lib/*` | Port the pattern into a private `@void-ds/build` package. |
| K6 | Tag-driven release **streams**, plus change entries grouped into cohorts. An `internal` cohort records changes that publish nothing. | `deckvault/RELEASING.md`, `scripts/release.ts` | Use the concept for independent versioning (§10). |
| K7 | Theme provider is SSR-safe: `mounted` guard, `prefers-color-scheme` detection, persisted choice. | `deckvault/apps/web/src/web/themes/ThemeProvider.tsx` | Keep the behavior and fix the FOUC: the theme is applied in `useEffect`, which runs after paint. Ship a blocking inline snippet (§5.6). |
| K8 | Multiple named themes are a real requirement: Nebula, Catppuccin ×4 flavors, Light, and 10 arcturus legacy themes. | `deckvault/apps/web/public/css/themes/*`, `arcturus/apps/web/public/css/themes/*` | Themes are first-class build outputs (§5.5). |
| K9 | BEM with a project prefix, and component CSS kept next to the component. | `.void-button--primary`, `.pokemon-button--primary` | Keep the `void-` block prefix. Move modifiers from classes to data attributes (§6). |

### 3.2 Fix: anti-patterns Void DS must design out

| ID | Finding | Evidence | Void DS countermeasure |
|---|---|---|---|
| A1 | **Doc/code drift.** DESIGN.md says primary = azure and hover = rose. The React Button uses violet as primary and azure on hover. DESIGN.md says root font-size is 15px, but `void-base.css` sets 16px. | `void-components/src/Button/Button.css:20-28`, `void-css/css/void-base.css:14` | Generated DESIGN.md plus a CI drift check (§9.2). |
| A2 | **Three competing variable namespaces in one repo**: `--void-color-brand-azure` (Style Dictionary), `--void-azure` (void-css component layer), and `--p-*` / `--s-*` (V3). | `void-css/css/components/void-button.css:12`, `redesign.css` | One naming grammar (§5.2), enforced by lint (§8.3). |
| A3 | **Dangling `var()` references.** `v2.css` maps `gray-50`, `gray-500` (24 uses), `brand-cyan`, `semantic-error`, `semantic-info` and `font-family-display`. None of them exist in the token source. | `apps/web/public/css/v2.css:29-60` vs `void-tokens/tokens/core/colors.json` | `void-ds check-refs`: every `var(--void-*)` must resolve against the token manifest, or the build fails. |
| A4 | Status colors (`success`) are hard-coded hex values outside the token set, and documented as such. | DESIGN.md "Status Colors" | Full status ramp in tokens. Stylelint forbids color literals outside `packages/tokens`. |
| A5 | Token source uses the legacy SD format (`value` / `type`, `{x.y.value}` refs). It also emits iOS/Android outputs that nobody consumes. | `void-tokens/tokens/**`, `config.ts` | DTCG `$value` / `$type` / `$description`, curly-brace aliases, web outputs only. |
| A6 | Component library builds with esbuild (ESM + CJS). Storybook aliases into package source. | `void-components/build/*`, `.storybook/main.ts` | `Bun.build` only. Storybook consumes **built** `dist/` through workspace deps, never source aliases. |
| A7 | Component APIs are closed: no `ref`, no rest-prop spread, `onClick` takes no event, a custom `ariaLabel` prop instead of `aria-label`, and no `asChild`. A Container/View split and `React.memo` wrap leaf primitives. | `void-components/src/Button/{types.ts,View.tsx}` | Open-by-default component contract (§7.2). Container/View is for app components, not primitives. |
| A8 | **Two theme systems in parallel**: a Catppuccin `<link>` stylesheet swap and a `data-theme` Nebula/Light provider. There is also a Pico compatibility layer: **373** `var(--pico-*)` references across components. | `deckvault/apps/web/src/web/contexts/Theme.tsx`, `themes/ThemeProvider.tsx`, `public/css/index.css` | Exactly one theming mechanism: attribute-scoped token sets (§5.5). |
| A9 | Hand-rolled modal behavior: Escape handling and focus save/restore, written per component. | `deckvault/apps/web/src/web/components/Modal/Modal.tsx` | Radix Dialog/AlertDialog/Popover handle focus trap, dismissal, portals and scroll lock. |
| A10 | Motion-heavy UI (GSAP, three.js) with only 5 `prefers-reduced-motion` guards in the whole web app. | `deckvault/apps/web/src/web/motion`, grep count | Motion tokens collapse to `0ms` under reduced-motion at the token layer (§5.4). |
| A11 | Storybook coverage is thin: 12 stories in deckvault, about 4 components with stories in arcturus. deckvault has the Chromatic addon but no CI wiring. | `find … -name '*.stories.tsx'` | Every component must have a story for every state. Chromatic runs in CI (§8). |

## 4. Architecture

### 4.1 Repository layout

```
void-ds/
├── package.json              # private root; workspaces: packages/*, apps/*
├── turbo.json
├── bunfig.toml
├── tsconfig.base.json
├── .changeset/               # independent versioning (§10)
├── DESIGN.md                 # GENERATED — do not edit (§9.2)
├── AGENTS.md                 # entry point for any agent working IN this repo
├── CLAUDE.md                 # → @AGENTS.md
├── .claude/
│   ├── agents/               # void-implementor, void-reviewer
│   └── skills/               # generated copies of packages/agent/skills (SPEC-AGENTIC §4.2)
├── stickersheet/             # Phase 0 static HTML+CSS (§11)
│   ├── palette.html
│   ├── stickersheet.html
│   └── stickersheet.css
├── packages/
│   ├── tokens/               # @void-ds/tokens      (public)
│   ├── css/                  # @void-ds/css         (public)  ← see OQ-1
│   ├── react/                # @void-ds/react       (public)
│   ├── elements/             # @void-ds/elements    (public)  web components
│   ├── build/                # @void-ds/build       (private) Bun.build presets, reporter
│   ├── lint/                 # @void-ds/lint        (private→public later) stylelint config + check-refs
│   └── tsconfig/             # @void-ds/tsconfig    (private)
└── apps/
    ├── storybook/            # React Storybook; composes elements via refs; Chromatic project A
    ├── storybook-elements/   # web-components-vite Storybook; Chromatic project B
    └── docs/                 # docs site: Markdown content rendered with @void-ds/react (§10.4)
```

### 4.2 Dependency graph

```
@void-ds/tokens ──► @void-ds/css ──► @void-ds/react     (peer: react, react-dom)
                                └──► @void-ds/elements  (no framework peer)
@void-ds/build, @void-ds/tsconfig, @void-ds/lint ──► (devDependency of all)
apps/storybook*, apps/docs ──► built dist/ of the public packages
```

**Why a separate `@void-ds/css` (decided, OQ-1):** React and web components must render the *same* visual contract. If component CSS lived inside `@void-ds/react`, the elements package would have to depend on React or copy the CSS. A framework-free CSS package also lets plain HTML and non-React projects use the system. This is the same split arcturus already has (`void-tokens` / `void-css` / `void-components`), but without the namespace drift.

### 4.3 Toolchain (pin exact versions at scaffold time)

| Concern | Choice |
|---|---|
| Runtime / package manager | Bun ≥ 1.3.14 (`packageManager` field pinned; `bunfig.toml` `exact = true`) |
| Pinned at scaffold (2026-11-30) | turbo 2.11.13 · typescript 7.0.2 (native; `--emitDeclarationOnly` + `isolatedDeclarations` verified) · @changesets/cli 3.1.0 · @types/bun 1.4.5 |
| Monorepo | Turborepo 2.x, Bun workspaces; internal dependencies pin the real version (never `workspace:`; `bun run check` enforces it) |
| Tokens | Style Dictionary (latest major, DTCG-native) |
| Bundling | `Bun.build` for JS and CSS. Type declarations come from a separate `tsc --emitDeclarationOnly` pass. |
| Behavior primitives | `radix-ui` (unified package) |
| React | 19.x (peer `^19`) |
| Docs / visual tests | Storybook 10 (`@storybook/react-vite`, `@storybook/web-components-vite`) + Chromatic |
| Unit / a11y tests | `bun test` + happy-dom + Testing Library. Storybook a11y addon (axe) for every story. |
| CSS lint | Stylelint + custom `@void-ds/lint` rules |
| Versioning | Changesets (independent mode) + `bun publish` |

## 5. Tokens (`@void-ds/tokens`)

### 5.1 Source format

- W3C DTCG JSON: `$value`, `$type`, `$description`, `$extensions`. Aliases use `{color.azure.500}`.
- `$extensions["dev.void-ds"]` carries agent metadata: `usage`, `do`, `dont`, `deprecated`, `since`.
- File layout:

```
packages/tokens/src/
├── ref/          # primitives: color ramps, space scale, radii, type scale, durations, easings, shadows, z
├── sys/          # semantic roles: surface, text, border, accent, status, focus, motion, typography roles
├── brands/
│   ├── signal/               # default brand: sys overrides (+ light/dark pairs)
│   ├── neon/                 # first-party brand
│   ├── editorial/            # first-party brand
│   └── …
└── comp/         # OPTIONAL component-default tokens (button.json, …) — see §5.2 tier 3
```

**As built (Phase 1, 2026-11-30):**
- **Source layout:** `src/global/{ref,sys}.tokens.json` for brand-independent tokens, and `src/brands/<id>.tokens.json` with one file per brand. The generator, renderer and gates live in `lib/*.ts`.
- **Style Dictionary 5.8:** a `void/expand-brand` preprocessor expands palette inputs and derives roles, then SD resolves aliases.
- **Brand files** carry metadata in root `$extensions["dev.void-ds"].brand`: id, name, order, default, status → family, white/black label steps, and changes.
- **Dark values** live in `$extensions["dev.void-ds"].dark`, and reduced-motion values in `.reducedMotion`.
- **No `comp/` tier yet.** Component defaults stay in `@void-ds/css` until Phase 2.

### 5.2 Naming grammar (the "cascading convention")

There are three tiers. Each tier may only reference the tier above it.

| Tier | Pattern | Example | Defined on | Who overrides it |
|---|---|---|---|---|
| **ref** (primitive) | `--void-ref-{category}-{name}[-{step}]` | `--void-ref-color-azure-500`, `--void-ref-space-4` | `:root` (`@layer void.tokens`) | Nobody, in normal use. Themes *re-point* sys tokens instead of editing ref values. |
| **sys** (semantic) | `--void-sys-{category}-{role}[-{variant}][-{state}]` | `--void-sys-color-surface-raised`, `--void-sys-color-accent-hover`, `--void-sys-motion-duration-fast` | `:root, [data-void-brand]` (`@layer void.themes`) | **Themes.** This is the public theming surface. |
| **comp** (component) | `--void-{component}-{property}[-{state}]` | `--void-button-bg`, `--void-button-bg-hover`, `--void-dialog-max-width` | The component's root selector (`@layer void.components`) | **Local overrides.** Any ancestor or the element itself, e.g. a page that wants a wider dialog. |

Rules:

1. Component CSS reads **only** its own `--void-{component}-*` variables. Those variables default to `sys` tokens. Component CSS never reads `ref` tokens directly.
2. **Variants re-assign public component variables. States write private "current" variables.** Properties read the private variable first and fall back to the public one:
   ```css
   @property --_void-button-bg { syntax: "*"; inherits: false; }   /* private, never inherited */

   .void-button {
     --void-button-bg: var(--void-sys-color-accent);              /* public API */
     --void-button-bg-hover: var(--void-sys-color-accent-hover);  /* public API */
     background: var(--_void-button-bg, var(--void-button-bg));
   }
   .void-button:where([data-variant="ghost"]) { --void-button-bg: transparent; }
   .void-button:hover { --_void-button-bg: var(--void-button-bg-hover); }
   ```
   Why: a consumer's un-layered `.promo { --void-button-bg: hotpink }` beats every layered Void DS rule. If `:hover` re-assigned the *public* variable, that override would silently kill hover. With a private state variable, hover still works and reads the consumer's `--void-button-bg-hover` if they set one. `inherits: false` stops a hovered parent from leaking state into nested components. Each property appears exactly once per component, and every customization is a public variable assignment. Lint rules: a `-hover`/`-active` default must never reference its own base variable (which would create a cycle), and `--_void-*` is never set outside Void DS.
   Persistent behavior states that Radix exposes as attributes (`[data-state="checked"]`, `[data-state="active"]`, `[aria-current]`) count as *variants*. They may re-assign public variables. Only transient interaction states (`:hover`, `:active`, `:focus-visible`) must use private variables.
   - **Pseudo-elements:** registered private vars don't inherit, so `::before`/`::after` can't read a parent's `--_void-*`. A state that changes a pseudo-element, such as the tab hover indicator, sets the property on the pseudo directly, e.g. `:hover:not([data-state="active"])::after`.
   - **Focus rings** are shared, with three placements:
     - outset (`--void-sys-focus-offset`) for standalone controls;
     - inset (`--void-sys-focus-offset-inset`) for items flush in a row or list: tabs, accordion, segmented, nav links, pagination;
     - hugging (`0`) for inline links in a trail (breadcrumb).
3. Category vocabulary is closed (lint-enforced by `check:refs`): `color, space, size, radius, border, font, text, leading, tracking, weight, shadow, motion, z, opacity, breakpoint`, plus the personality and behaviour categories `hover, heading, prose, focus, backdrop` (amended 2026-11-30, §5.5.1).
4. No abbreviations beyond `bg`, `fg`, `sys`, `ref`, `comp`.

### 5.3 Color

- Primitives are authored in **OKLCH** (from K1), as ramps 50–950. Gamut-mapped sRGB fallbacks are emitted only if a target browser needs them (OQ-6).
- Semantic roles (minimum set): `surface-{0,1,2,3,overlay}`, `text-{default,strong,muted,subtle,on-accent,on-status}`, `border-{subtle,default,strong,focus}`, `accent[-hover|-active|-wash|-ring]`, `secondary[...]`, and for each of `info|success|warning|danger`: `{base,fg,wash,border}`, plus `selection` and `focus-ring`.
- Derived values (washes, rings) use `color-mix(in oklab, …)` inside sys tokens, so they always follow the theme.
- Each fg/bg pair in each theme × mode gets a contrast report at build time: WCAG 2.2 AA plus APCA as information. A sub-AA pair for body text **fails the build**. Large-text-only pairs must declare `$extensions["dev.void-ds"].contrast = "large"`. The DESIGN.md note about white-on-azure at ~3.5:1 shows why this has to be automated.

**Palette v2 (2026-11-30).** The brand ramps were refit to Tailwind v4's OKLCH palette and the semantic layer to Chakra's colorPalette slots (research: `docs/research/ui-kit-polish.md` §Palette):
- Ramps come from `[hue, peak chroma]`, with per-family lightness lift and hue drift, near-grey tints, and sRGB gamut mapping.
- Every tone (accent, info, success, warning, danger) exposes the same slots: base, `-hover`, `-fg`, `-wash`, `-muted`, `-border`, `-on`.
- Danger moved to a dedicated **crimson** `red` ramp (17°, cooling as it darkens, so it never reads brick or coral). Its solid sits at step 600 in light and 500 in dark. Info moved to a `sky` ramp distinct from the azure accent.
- The contrast gate now covers 23 pairs per brand × mode, including solid status labels, soft hovers, placeholders and focus inside overlays: 138/138 pass.
- **Ported in Phase 1** to `packages/tokens/lib/palette.ts` and `expand.ts` as the SD preprocessor. Brands author only `[hue, chroma]` (with optional `lift`/`drift`) plus roles.
- **Deviation, by design:** ref colour ramps are **brand-scoped**. They are emitted inside each brand's selector, not on `:root`, because each brand generates its own ramps (Neon's azure is more saturated than Signal's). Non-colour refs are global on `:root`.
- **Neutral ramps are now gamut-mapped** like hue ramps. Signal's and Editorial's tinted `ink-0` (L=1) used to clip to `#fdffff` in the browser; it now maps to `#ffffff`. The largest pixel change anywhere is 4/255.

### 5.4 Type, space, motion, elevation

- **Root font size:** do **not** set `html { font-size }`. arcturus's 15px root broke `rem` assumptions. Type scale uses `rem` plus optional fluid `clamp()` steps (from K1). `--void-sys-font-{display,body,ui,mono}` are theme-able families.
- **Space:** a 4px-based ref scale (`--void-ref-space-{0,1,2,3,4,6,8,12,16,24}`) plus semantic `--void-sys-space-{gutter,section,stack-*,inline-*}`.
- **Motion:** `--void-sys-motion-duration-{instant,fast,base,slow}` and `--void-sys-motion-ease-{standard,out,in,emphasized}`. Under `@media (prefers-reduced-motion: reduce)` every duration resolves to `0ms` **at the token layer**, so components cannot forget (fixes A10).
- **Elevation:** surface steps plus border first, shadows second. Shadow values are theme-aware, because black shadows are invisible on near-black surfaces (DESIGN.md already notes the 0.5 alpha).
- **Focus:** a single `--void-sys-focus-ring` (width, offset, color) used by every interactive component, so focus is never a per-component decision.

### 5.5 Brands, modes and themes

Terminology: **theme = brand × mode**.

- A **brand** is a named set of `sys` overrides, scoped by `[data-void-brand="<id>"]`. It is a complete identity: color roles, font families, radii, and a small set of **personality tokens** (§5.5.1). Components never branch on brand. Everything a brand changes, it changes through variables.
- Void DS ships **three first-party brands** (decided 2026-11-25; see `stickersheet/palette.html`):

  | Brand | `data-void-brand` | Identity | Type |
  |---|---|---|---|
  | **Void Signal** *(default on `:root`)* | `signal` | Cool ink neutrals, tuned OKLCH azure/rose/violet/amber/orange; rose hover signature; dark labels on bright accents in dark mode | Fira Sans / JetBrains Mono |
  | **Void Neon** | `neon` | Pure black/neutral gray, max-chroma neon accents; every hover pivots to rose; hover lift + glow; accent rule under headings | Fira Sans / JetBrains Mono |
  | **Void Editorial** | `editorial` | The reading brand. It uses Signal's ink + azure ramps and status hues, a softer ink-950 dark canvas, one azure accent whose hover stays in hue, a monochrome ink secondary, no lift or glow, and roomy prose tokens (§5.5.1) | Source Serif 4 (display + body) / Fira Sans (UI) / JetBrains Mono |

  All three brands share one UI font (Fira Sans), one code font (JetBrains Mono) and one hue vocabulary (azure, rose, violet, amber, orange, green). They differ in neutrals, role assignments, personality, prose tokens and, for Editorial only, a serif `font-display` / `font-body`. So controls look the same everywhere, and only reading surfaces change voice. *(2026-11-25: Editorial was reconciled onto the shared ramps and UI font. Its warm-paper palette and Fraunces were dropped. At the requester's direction, it keeps a serif for headings and reading text: Source Serif 4, one family with optical sizes.)*
  Neon and Editorial are *adjusted* from their arcturus sources so that every role pair passes WCAG AA, which §5.3 requires. The adjustments are listed per brand in `palette.js` (`changes`) and on the palette page.
- A **mode** is light/dark *within* a brand. sys tokens are authored as pairs and emitted with `light-dark()`. Mode is controlled only through `color-scheme`:
  ```css
  :root { color-scheme: light dark; }                 /* follow OS */
  [data-void-mode="light"] { color-scheme: light; }
  [data-void-mode="dark"]  { color-scheme: dark; }
  ```
  **Every first-party theme ships both light and dark** (OQ-3). Single-mode themes are allowed only for consumer-authored themes, which declare `color-scheme: dark|light` and hide the mode toggle.
- Brands and modes **nest independently**. `[data-void-brand]` and/or `[data-void-mode]` on any subtree re-themes that subtree, including Radix portals (§7.4). For example, an Editorial article card can sit inside a Signal app shell.
- **Consumer brands:** `bunx @void-ds/tokens brand init <name> --from signal` scaffolds a DTCG override file containing only sys tokens. `bunx @void-ds/tokens build --brand ./my-brand` emits `my-brand.css`, validated by the same contrast gate. A consumer can also write the CSS by hand, because sys variables are the documented public API. A brand may override a subset of tokens; anything it omits falls through to the `:root` default (Signal).

#### 5.5.1 Personality tokens

These are tokens for brand behavior that isn't color. Components read them, and every brand must define them (lint-enforced):

| Token | Signal | Neon | Editorial |
|---|---|---|---|
| `--void-sys-hover-lift` | `-1px` | `-1px` | `0px` |
| `--void-sys-shadow-hover` | soft drop shadow | accent-hover glow | `0 0 0 0 transparent` (a no-op that stays a valid `<shadow>`, so components can layer it) |
| `--void-sys-heading-rule` | `none` | `2px solid accent` | `none` |
| `--void-sys-heading-tracking` | `-0.01em` | `0` | `-0.012em` |
| `--void-sys-heading-weight` | `700` | `700` | `600` |
| `--void-sys-prose-size` | `1rem` | `1rem` | `1.1875rem` |
| `--void-sys-prose-leading` | `1.65` | `1.65` | `1.75` |
| `--void-sys-prose-measure` | `72ch` | `72ch` | `66ch` |
| `--void-sys-prose-flow` | `1em` | `1em` | `1.25em` |

The `prose-*` tokens drive **`.void-prose`** (React `<Prose>`, T1). It is an element-styled container for long-form Markdown/CMS markup: headings, lead paragraph (`p[data-lead]`), links, lists, blockquote/cite, `hr`, inline and block code, figure/figcaption, tables. Every rule is wrapped in `:where()`, so the container's specificity is a single class, and consumer CSS and nested `void-*` components win. Links styled by prose are only those without a class (`a:not([class])`).

#### 5.5.2 Derived component roles

These sys roles were added 2026-11-30 for the UI-kit polish pass (research: `docs/research/ui-kit-polish.md`). Each is **computed from the brand's existing roles**, never a new hue. They are emitted per brand (not on `:root`), so a nested brand resolves its own `text-strong`.

| Role | Light | Dark | Used by |
|---|---|---|---|
| `hairline` / `hairline-strong` | `text-strong` at 10% / 18% | 10% / 16% | Card, menu, dialog rings; control borders |
| `fill-hover` / `fill-active` | `text-strong` at 5% / 9% | 6% / 10% | Ghost and menu-item hover, tracks, footers |
| `surface-raised` | `surface-0` | `surface-1` | Cards, secondary button, enclosed accordion |
| `surface-overlay` | `surface-0` | `surface-2` | Menus, popovers, select content, dialogs, toasts |
| `surface-selected` | `surface-0` | `surface-3` | Active segment / enclosed tab |
| `field` | `surface-0` | `text-strong` at 4% | Input, checkbox and radio backgrounds |
| `accent-muted` | accent 20% on `surface-0` | 28% | Soft-variant hover, avatar fallback |
| `{status}-hover`, `{status}-muted` | step 800 (warning 500, danger 700); 500 at 24% | step 300 (danger 400); 500 at 34% | Solid hover; soft hover (Palette v2) |

Non-brand foundation tokens added in the same pass (§5.4): `--void-sys-shadow-{xs,sm,md,lg,xl}` (Tailwind values with `light-dark()` alphas), `--void-sys-shadow-inset-highlight`, `--void-sys-size-control-{xs,sm,md,lg,xl}` = 28/32/36/40/44px (36px default, where Tailwind, Catalyst and Chakra converge), a mode-aware `--void-sys-color-scrim`, and `--void-sys-backdrop-blur`.

Neon's "every hover pivots to rose" is *not* a personality token. It falls out of the color roles: `accent-hover`, `secondary-hover` and `danger-hover` all point at rose.

### 5.6 Outputs and exports

| Export | File | Contents |
|---|---|---|
| `@void-ds/tokens/css` | `dist/css/void.css` | `@layer void.tokens, void.themes`: ref tokens, the default brand (Signal) on `:root`, mode rules, reduced-motion rules |
| `@void-ds/tokens/css/brands/*` | `dist/css/brands/{signal,neon,editorial}.css` | One brand each, scoped to `[data-void-brand]`, for on-demand loading. `@void-ds/tokens/css/all` bundles all three. |
| `@void-ds/tokens` | `dist/{bun,node,browser}/index.js` + `.d.ts` | Typed token values and names (`tokens.sys.color.accent` → `"var(--void-sys-color-accent)"`) |
| `@void-ds/tokens/json` | `dist/json/tokens.json` | Flat and nested, with `$extensions` preserved |
| `@void-ds/tokens/resolved` | `dist/json/resolved.json` | Every sys colour as sRGB hex per brand × mode (`#rrggbbaa` when translucent) plus font stacks, evaluated by the contrast gate's colour engine. For surfaces that can't read custom properties (Storybook's manager theme, native, canvas). |
| `@void-ds/tokens/manifest` | `dist/void.tokens.manifest.json` | Agent manifest (§9.1) |
| `@void-ds/tokens/iife` | `dist/iife/void-tokens.js` | `window.VoidTokens` (names, brand metadata, theme script) for pages without a bundler, and for the stickersheet over `file://` |
| `bin: void-tokens` | `dist/cli.js` (Bun) | `brand init`, `build --brand`, `check --brand`: the consumer-brand path (§5.5) |
| `@void-ds/tokens/theme-script` | `dist/theme-script.js` | ~250B (as built) blocking inline snippet that reads the persisted brand/mode and sets `data-void-brand` / `data-void-mode` before first paint (fixes K7 FOUC) |

Possible later output: a Tailwind v4 `@theme` mapping (`@void-ds/tokens/tailwind.css`), because arcturus already bridges Void to Tailwind. Not in v1.

## 6. CSS (`@void-ds/css`)

### 6.1 Cascade layers

```css
@layer void.reset, void.tokens, void.themes, void.base, void.components, void.utilities;
```

- Every rule ships inside a `void.*` layer, so **any un-layered consumer CSS beats Void DS without specificity fights**. This is the main extensibility mechanism. Consumers never need `!important`, and lint bans it inside Void DS.
- `void.base` is opt-in element styling (prose, headings, code). The audit's structural rules, such as the h1/h2 borders, become **theme-level** decisions here rather than hard rules.

### 6.2 Selector conventions

| Concern | Convention | Example |
|---|---|---|
| Block | `.void-{component}` | `.void-button` |
| Part / element | `.void-{component}__{part}` | `.void-dialog__title` |
| Variant / size / tone (author-set) | `data-*` attribute | `[data-variant="ghost"]`, `[data-size="sm"]`, `[data-tone="danger"]` |
| Interactive state (behavior-set) | **Radix's own data attributes** | `[data-state="open"]`, `[data-disabled]`, `[data-highlighted]`, `[data-orientation]`, `[data-side]` |
| Native state | pseudo-classes | `:hover`, `:focus-visible`, `:active`, `:disabled`, `:user-invalid` |

Why data attributes: Radix already emits `data-state` and related attributes. If variants use the same mechanism, then **the same stylesheet styles React, web components and hand-written HTML**, as long as each emits the same attributes. That attribute set is the cross-framework contract.

Specificity is kept flat by wrapping modifiers in `:where()` where needed. Target: every component rule ≤ (0,2,0).

### 6.3 Exports

- `@void-ds/css` → everything: reset + tokens + themes + base + all components.
- `@void-ds/css/components/{name}.css` → one component, for granular loading.
- `@void-ds/css/base.css`, `@void-ds/css/reset.css`.
- Built with `Bun.build` CSS bundling (resolves the `@import` graph, minifies, and emits source maps). No PostCSS unless OQ-6 requires fallbacks.

**As built (Phase 2, 2026-11-30):**
- **Sources:** `packages/css/src/{reset,base,index}.css` plus `src/components/*.css`, one file per component, in the cascade order listed in `components.txt`. Each private state variable is registered with `@property` in the file that owns it.
- **Bundling, deviation from above:** `build.ts` inlines the `@import` graph verbatim instead of using `Bun.build`. Bun's CSS lowering rewrites `light-dark()` into `--buncss-*` fallbacks that resolve where a token is *declared* (`:root`), which breaks nested `[data-void-mode]` subtrees (§5.5).
- **Outputs:** `dist/void.css` (everything, including `@void-ds/tokens/css/all`), `void.min.css`, `reset.css`, `base.css`, and `components/<name>.css`, each with the shared focus/tone rules prepended.
- **lint:css** is Stylelint built-ins configured in `@void-ds/lint`:
  - bans colour literals and `!important`;
  - enforces the class and custom-property patterns;
  - sets a specificity ceiling of `0,4,2`, which locks today's worst case. The (0,2,0) target in §6.2 remains a goal.
- **Literal lengths are allowed** in component variable defaults. The remaining colour literals moved to tokens: `--void-sys-color-white`, `--void-sys-color-black`, `--void-sys-shadow-thumb`.
- **check:refs** is `packages/lint/check-refs.ts`. It checks that `var(--void-*)` resolves, that private variables are registered and never set outside the CSS package, and that component selectors target `.void-*` or `[data-*]`.

### 6.4 Component polish recipe

The stickersheet components follow one shared recipe, distilled from Chakra v3's source recipes and Tailwind Plus / Catalyst (details and the per-component table: `docs/research/ui-kit-polish.md`):

1. **Edges are alpha, not grey.** Rings and borders use `hairline` / `hairline-strong`, so they read on any surface and any brand.
2. **Raised = hairline ring + shadow on a raised surface.** Cards take xs; menus, popovers and toasts take lg; dialogs take xl. In dark mode the raised and overlay surfaces are *lighter* than the page.
3. **Solid fills have depth.** A 1px edge a step darker than the fill, a 1px inset top highlight, and an xs shadow. Pressing removes the highlight.
4. **Variants × tone.** `data-variant` (solid · soft · outline · ghost · plain, plus the `secondary` and `danger` aliases) times `data-tone` (accent · neutral · info · success · warning · danger) through `--void-tone-*`. This is Chakra's `colorPalette` in CSS variables.
5. **Quiet icons.** In neutral contexts icons sit one step quieter than their label and come up on hover or highlight.
6. **Fields** use an alpha border and xs shadow at rest. Focus = accent border + 3px soft ring. Invalid shows a danger border, with the ring only while focused. Disabled dims fill and text rather than using opacity.
7. **Nested radii** = outer radius − inner padding (menu items, enclosed tabs, footers).
8. **Overlays enter** with a 0.96 scale-fade from Radix's transform-origin variable. Durations come from tokens, so reduced motion zeroes them.
9. **Sentence case everywhere.** No uppercase badges or menu labels. Eyebrows are the only tracked caps.
10. **Brand personality applies only where it reads as intentional:** solid and secondary buttons and interactive cards. Dense controls (pagination, groups, menus) never lift or glow.

**Forced states in the stickersheet are generated.** `stickersheet/tools/gen-force-states.ts` (Bun) mirrors every `:hover` / `:focus-visible` / `:active` rule in `void.css` as `[data-force~=…]` into `force-states.css`, so the review sheet cannot drift from the real states. Run it after editing `void.css`.

## 7. React (`@void-ds/react`)

### 7.1 Radix usage

Behavior comes from `radix-ui`. Void components are thin styled wrappers that add the `void-` class and data attributes, and **re-export Radix's compound structure unchanged**, e.g. `Dialog.Root / Trigger / Content / Title`. Radix does not cover everything, so Void builds a component on native elements only when Radix has no primitive (Button, Badge, Card, Input, Textarea, Stack, …). Those components still use `Slot` for `asChild`.

### 7.2 Component contract (every component)

1. Props extend the underlying element's or primitive's props (`ComponentPropsWithRef<'button'>` / `ComponentPropsWithRef<typeof RadixX.Root>`). The rest props are **spread** and `className` is **merged**. `ref` is passed through as a prop, the React 19 way. Fixes A7.
2. `asChild` wherever polymorphism makes sense.
3. Variants are typed string-literal unions mapped 1:1 to `data-*` attributes. The component emits no inline styles. Per-instance customization goes through `style={{ '--void-button-bg': … }}`, typed via a `VoidCSSVars<'button'>` helper generated from the token/component manifest.
4. No CSS side-effect imports in JS. Consumers load `@void-ds/css` once, which keeps SSR and RSC clean. A `'use client'` banner is added only to entries that need it, i.e. Radix-backed interactive components.
5. No `React.memo` or Container/View by default. Those stay app-level patterns (arcturus skill K3), not primitive patterns.
6. Each component folder contains:
   ```
   Button/
   ├── Button.tsx
   ├── Button.meta.ts      # agent manifest source (§9.1)
   ├── Button.stories.tsx  # every variant × size × state × theme-mode
   ├── Button.test.tsx     # behavior + axe
   └── index.ts
   ```
   The CSS for it lives at `packages/css/src/components/button.css`.

**As built (Phase 3, 2026-11-30):**
- **Build:** modules are preserved, with every source file emitted one-to-one. `.tsx` files go through `Bun.build` (production `react/jsx-runtime`). `.ts` barrels go through `Bun.Transpiler`, because `Bun.build` drops the import half of externalized `export { x } from` re-exports.
- **`'use client'`** is hoisted to the top of exactly the modules that declare it. `test/dist.test.ts` imports the built package and asserts this.
- **Imports** are rewritten to explicit `.js` paths in JS and in `.d.ts`.
- **`VoidCSSVars<'button'>`** is generated from the variables each component declares in `@void-ds/css` (`scripts/gen-css-vars.ts`).
- **`ThemeScope`** (§7.4) provides nested brand/mode context, and portal content (Select now, every overlay in Phase 4) re-applies it.
- **Tests** run under `bun test` with happy-dom, Testing Library and axe-core. Contrast stays with the token gate.
- **Storybook 10** (`apps/storybook`) resolves the built package. Its preview has `brand`/`mode` globals and Chromatic modes for all six themes, and its state matrices reuse the generated `force-states.css`. Chromatic runs in CI when the `CHROMATIC_PROJECT_TOKEN` secret is set.

### 7.3 `ThemeProvider`

`<VoidThemeProvider brand mode storageKey>` sets attributes on a target element (`<html>` by default) and persists the choice. It pairs with the `theme-script` for no-FOUC SSR, and exposes `useVoidTheme()`. It contains no styling logic, because themes are pure CSS.

### 7.4 Portals

Radix portals render outside the themed subtree. `VoidPortalContainer` / context therefore re-applies the nearest `data-void-brand` / `data-void-mode` to portal content, so a nested theme also covers its overlays.

**As built (Phase 4, 2026-11-30):**
- **`VoidThemeProvider` / `useVoidTheme` / `ThemeSwitcher`** write the same `localStorage` key and `{ brand, mode }` shape as `@void-ds/tokens/theme-script`, so the server-rendered first paint and React state agree. Mode `system` removes `data-void-mode`. `target` lets a subtree (e.g. a Storybook canvas) host the attributes.
- **Portals:** every portalled surface re-applies the nearest `ThemeScope` brand/mode. That covers Select, Dialog/AlertDialog (on the overlay), Popover, Tooltip, DropdownMenu and its sub-menus, and the Toast viewport. The Storybook decorator itself is a `ThemeScope`.
- **Dialog layout:** the overlay doubles as the centring, scrollable positioner (the Radix scrollable-overlay pattern), so `.void-dialog` stays `position: relative`.
- **Toast** gains a `.void-toast-viewport` plus swipe/enter/exit CSS. `ToastProvider` + `useToast()` provide an imperative queue.

### 7.5 v1 inventory

The inventory is the union of what both repos already built (arcturus `void-components` + `void-css`, deckvault `components/`), mapped to Radix where possible.

| Tier | Components | Radix |
|---|---|---|
| T1 Foundations | Button (+ ButtonGroup), IconButton, Link, Badge, Card (header/body/footer/media slots), Separator, Stack, Grid, Container, Heading, Text, Prose, Code, Kbd, VisuallyHidden, Spinner, UnstyledButton | Slot, Separator, VisuallyHidden |
| T2 Forms | Label, Field (label + hint + error wiring), Input, Textarea, Select, Checkbox, RadioGroup, Switch | Label, Select, Checkbox, RadioGroup, Switch |
| T2 Data | Table (sortable headers, selected rows, density), EmptyState | — (native `<table>`) |
| T3 Overlays | Dialog, AlertDialog, Popover, Tooltip, DropdownMenu, Toast | same-named primitives |
| T4 Navigation / feedback | Tabs, Accordion, Breadcrumb, Pagination, Nav + NavLink (horizontal / vertical), Progress (+ ProgressField), Alert/Callout, Avatar, ScrollArea, ThemeSwitcher, Skeleton, AppShell | Tabs, Accordion, Progress, Avatar, ScrollArea, ToggleGroup |

Table, EmptyState, Skeleton, AppShell and UnstyledButton were added on 2026-12-04 to close the gaps the A0 patterns surfaced (SPEC-AGENTIC §3.3). They are CSS + React only: HTML users write the `void-*` classes directly; no custom elements yet.

Out of scope for v1: domain components (DeckCard, MatchupMatrix, PostGrid, …). Those belong to apps that are *built on* Void DS.

## 8. Web components (`@void-ds/elements`)

### 8.1 Position

Radix is React-only (C6 applies to React). The elements package honours the same contract by emitting the same classes and data attributes (§6.2) and following the WAI-ARIA APG pattern that each Radix primitive implements. It must **not** wrap React.

### 8.2 v1 scope and approach (decided, OQ-2)

- **Light DOM** custom elements built on a tiny shared base class, with no framework. Global `@void-ds/css` styles them through the normal cascade, so the theming and override story is identical to React. Shadow DOM is deferred; it would need `adoptedStyleSheets` and `::part` and would break the "consumer CSS just works" property.
- v1 includes only the presentational and natively-backed subset: `void-button`, `void-badge`, `void-card`, `void-alert`, `void-spinner`, `void-progress`, `void-separator`, `void-tabs`, `void-switch`, `void-theme-switcher`.
- Overlays (dialog, popover, tooltip, menu) come in v2, built on native `<dialog>`, `popover` and CSS anchor positioning, and checked against the same Chromatic stories.
- Custom element names use the `void-` prefix. `customElements.define` is guarded against double registration. Each element is importable on its own (`@void-ds/elements/button`).

**As built (Phase 5, 2026-11-30):**
- **The v1 subset is implemented,** plus `void-tab` and `void-tab-panel`.
- **Wrappers vs hosts:** wrapper elements (`void-button`, `void-switch`, `void-theme-switcher`) upgrade into native controls with `display: contents`. Presentational elements style their host.
- **Late children:** a base-class `MutationObserver` adopts children that arrive after `connectedCallback`, which the streaming parser and frameworks both cause.
- **Build:** modules are preserved (`Bun.Transpiler`), because `Bun.build` splitting drops barrel re-exports.
- **Manifest:** the CEM (`custom-elements.json`) is enriched from the React manifests.
- **Parity:** structural parity with React is unit-tested (`renderToStaticMarkup`). Visual parity was checked by pixel-diffing the two Storybooks: the Badge matrix is identical, and the Button state matrix is identical except for spinner animation phase.
- **Storybook B:** `apps/storybook-elements` (`@storybook/web-components-vite`) has the same globals and Chromatic modes.

## 9. Agent layer

> **Next:** `SPEC-AGENTIC.md` (draft) evolves this layer into an agentic design system: knowledge model v2, delivery tiers, eslint enforcement, MCP server, verification, generative UI and an eval-driven learning loop.

### 9.1 Manifest

`Button.meta.ts` (React) is the single source. It declares the description, anatomy/parts, props → data-attr map, variants, sizes, states, the comp CSS variables the component reads and their sys defaults, a11y notes (keyboard map, ARIA), `do` / `dont` lists, Radix primitive, element equivalent, and status (`experimental | stable | deprecated`).

The build merges the meta files with the token manifest into:

- `@void-ds/react/manifest` → `dist/void.manifest.json` (JSON Schema published alongside it)
- `@void-ds/elements/manifest` → a Custom Elements Manifest (`custom-elements.json`, the standard format) for the web components

### 9.2 Generated `DESIGN.md`

`bun run docs:design` renders `DESIGN.md` from the manifests in the arcturus frontmatter-plus-prose format (K4). The output includes per-theme quick color references and per-component "agent prompt" recipes. CI runs the generator and **fails if the committed file differs** (fixes A1). Each published package also ships its own slice as `README.agent.md`.

### 9.3 Skills and agents

| Artifact | Lives in | For |
|---|---|---|
| `void-ds-contribute` skill | `.claude/skills/` | Adding or changing a token or component: the checklist, rule IDs, and the commands that must pass. |
| `void-ds-consume` skill (replaced by `void-ds-build` in A3, SPEC-AGENTIC §4.2) | `.claude/skills/` **and** shipped in `@void-ds/react/agent/SKILL.md` | Projects that install Void DS: setup, theming, overrides, which component to use when. Rules use IDs (K3), e.g. `(ID: NO_RAW_COLOR)`, `(ID: OVERRIDE_VIA_COMP_VAR)`. |
| `void-implementor` agent | `.claude/agents/` | Builds against this spec, phase by phase, and stops at gates. |
| `void-reviewer` agent | `.claude/agents/` | Read-only. Checks a diff against §5–§8 and runs the guardrails. |
| `AGENTS.md` | root | Repo map, commands, gates, and "never edit generated files". |

**As built (Phase 6, 2026-11-30):**
- `packages/knowledge/src/generate-design.ts` (`bun run docs:design`; moved from `scripts/docs-design.ts` in A0) renders `DESIGN.md` (arcturus frontmatter, per brand × mode quick colours resolved to hex by the token colour evaluator, component reference, example prompts) and `README.agent.md` in every public package, and copies the consume skill to `@void-ds/react/agent/SKILL.md`. `--check` fails on drift.
- `packages/knowledge/src/rules.ts` (rules v2, SPEC-AGENTIC §3.2; was `scripts/rules.ts`) holds the stable rule IDs (e.g. `NO_RAW_COLOR`, `OVERRIDE_VIA_COMP_VAR`, `PORTAL_SCOPE`). DESIGN.md, the slices and the skills all quote them.
- `scripts/check-manifest.ts` checks that every component folder has a meta and a story, that meta props exist in the source, that every declared state appears in its story, and that every component is tested. Stories are one file per component folder.
- Skills `void-ds-consume` and `void-ds-contribute`; agents `void-implementor` and `void-reviewer` (model `claude-opus-5-5`).

### 9.4 Guardrails (agent-runnable, CI-enforced)

| Command | Fails when |
|---|---|
| `bun run check:refs` | Any `var(--void-*)` in CSS, TSX or stories doesn't resolve to a token or declared comp var (A3). |
| `bun run lint:css` | Color/length literals appear outside `packages/tokens`; a selector doesn't start with `.void-` or a data attribute; `!important` is used; a comp var is read without being declared on the root; a category is not in the vocabulary. |
| `bun run check:contrast` | Any declared fg/bg pair, in any theme × mode, is below its declared WCAG level. |
| `bun run check:manifest` | A component lacks a meta file, the meta file disagrees with exported prop types, or a declared state lacks a story. |
| `bun run docs:design --check` | DESIGN.md is stale. |

## 10. Build, versioning, release

### 10.1 Builds

Each public package has its own `build.ts` that uses `@void-ds/build` presets:

- `Bun.build` with `packages: 'external'`, one entrypoint per component, `splitting: true`, and sourcemaps. It produces:
  - `dist/bun/` (`target: 'bun'`)
  - `dist/node/` (`target: 'node'`)
  - `dist/browser/` (`target: 'browser'`) — what Vite, webpack and similar bundlers resolve
- Then `tsc --emitDeclarationOnly` → `dist/types/`.
- `exports` point **only at built `dist/` files, never `.ts` source**:
  ```json
  ".": {
    "types":   "./dist/types/index.d.ts",
    "bun":     "./dist/bun/index.js",
    "node":    "./dist/node/index.js",
    "browser": "./dist/browser/index.js",
    "default": "./dist/browser/index.js"
  }
  ```
- ESM only. CJS is OQ-5.
- Turborepo pipeline: `tokens#build → css#build → {react,elements}#build → storybook#build`. Caches `dist/**`. `check:*` tasks depend on `^build`.
- Publish dry-run gate: `bunx publint` and `@arethetypeswrong/cli` on every public package.

### 10.2 Versioning and release

- **Changesets in independent mode.** Every PR that changes a public package adds a changeset. Repo-only changes use an empty changeset, which is the equivalent of deckvault's `internal` cohort (K6).
- `changeset version` bumps only the packages it touches, plus internal dependents according to the configured `updateInternalDependencies`. Tags are per package: `@void-ds/react@1.4.0`.
- Publishing runs in CI through `changeset publish` (npm) after `turbo build` and the guardrails pass. npm ships package.json as it is, so internal dependencies pin real versions, never `workspace:`.
- Storybook deploys to **Chromatic** (hosted docs and visual review) on every `main` push. The stickersheet deploys as static pages.

### 10.3 Storybook and Chromatic

- Storybook toolbar globals: `brand` and `mode`. A decorator sets `data-void-brand` / `data-void-mode`.
- **Chromatic modes** snapshot every story in each brand × mode (3 × 2 = 6 modes).
- TurboSnap (`onlyChanged`) is enabled, and each Storybook is a separate Chromatic project.
- Interaction tests (`play`) cover keyboard paths: open/close, roving focus, Escape.
- The a11y addon runs as a test. A violation fails CI.

### 10.4 Storybook chrome and the docs site

**Storybook chrome.** Both Storybooks theme their own UI (manager and docs pages) from `@void-ds/tokens/resolved` through one module, `apps/storybook/.storybook/void-theme.ts`. First paint follows the OS colour scheme; after that the chrome follows the Brand / Mode toolbar globals, so the whole UI re-skins with the canvas.

**Docs site (`apps/docs`).** A static site that dogfoods the system.
- **Copy is Markdown.** Every page is `content/<section>/<page>.md`, with frontmatter for title, description, eyebrow and order. Section labels live in `content/<section>/_section.md`.
- **Rendering.** Bun's built-in `Bun.markdown.react` maps Markdown onto `@void-ds/react`: pages sit in `Prose`, callouts (`> [!NOTE]`) become `Alert`, and code becomes `Pre`/`Code`. The chrome is Nav, Breadcrumb, Card, ThemeSwitcher and friends.
- **Demos.** A ```` ```demo file/Export ```` fence renders a live example from `src/demos/<file>.tsx`, then shows that export's source sliced from the same file. Each demo is its own React root (with a unique `identifierPrefix`) and hydrates as an island. The theme controls mount client-side.
- **API.** An ```` ```api Name … ```` fence renders props, keyboard map, anatomy and do/don't from `@void-ds/react/manifest`.
- **Gates.** The build fails on an unknown demo, an unknown api block or a broken internal link. Tests assert that every demo is used and every manifest component has an API section.
- **Commands.** `bun run docs:dev` (watch + serve on :4321) and `bun run build` (`apps/docs/dist`).

## 11. Phases and gates

| Phase | Deliverable | Exit / gate |
|---|---|---|
| **0 — Alignment** | ✅ **Complete 2026-11-30.** ✅ `stickersheet/palette.html` (palette v2, crimson danger) · ✅ `stickersheet/stickersheet.html` (polished components) · ✅ root scaffold (Bun workspaces, Turborepo, `@void-ds/tsconfig`, Changesets, `AGENTS.md`, package skeletons). Root scaffold (workspace, turbo, tsconfig, AGENTS.md). **`stickersheet/palette.html`**: 2–4 brand palette candidates (see below), each showing ramps, semantic roles in light and dark, live contrast badges, and sample UI. **`stickersheet/stickersheet.html`**: every T1–T4 component × variant × size × state (default, hover, focus-visible, active, disabled, invalid, loading, open) × mode, in static HTML+CSS already written in the §5.2 / §6.2 conventions. Forced states are shown by setting comp vars inline. No JS frameworks and no build step. | **GATE 0** (requester): palette chosen, inventory and state matrix approved, naming convention approved. Stickersheet CSS is promoted as the seed of `@void-ds/css`. |
| 1 — Tokens | ✅ **Built 2026-11-30** (branch `phase-1/tokens`). DTCG sources, SD build, all §5.6 outputs, contrast gate, `check:refs`, consumer CLI, Nebula example, tests, publint + attw clean. | ✅ The stickersheet and palette page load `packages/tokens/dist`, and `brands.js` is retired. Before/after renders were **pixel-identical** across all six themes and the palette page, with animations frozen. That was before the deliberate neutral gamut fix (max Δ 4/255). |
| 2 — CSS | ✅ **Built 2026-11-30.** Layers, reset, base, all T1–T4 component CSS (29 files), Stylelint config, check-refs, tests. The stickersheet and palette page load `packages/css/dist/void.css`. | ✅ Lint and refs green. The palette page is pixel-identical. The stickersheet's only change is pagination digits, which became tabular as intended once the reset let `font-variant-numeric` reach buttons. |
| 3 — React T1–T2 + Storybook + Chromatic | ✅ **Built 2026-11-30.** T1–T2 components with meta, stories, tests (axe), a dist import test, `.github/workflows/ci.yml`, and Storybook 10. | Storybook builds and renders from dist (verified headless across brands). The Chromatic baseline needs a project token, so the CI step is ready but dormant. **GATE 1** was waived by the requester ("work through these phases autonomously"). |
| 4 — React T3–T4 | ✅ **Built 2026-11-30.** Dialog/AlertDialog, Popover, Tooltip, DropdownMenu, Toast (+ `useToast`), Tabs, Segmented, Accordion, Breadcrumb, Pagination (+ `getPageRange`), Nav/NavLink, Progress/ProgressField, Alert, Avatar/AvatarGroup, ScrollArea, VoidThemeProvider/ThemeSwitcher. 32 tests (behaviour + axe); stories for every component. | ✅ All guardrails green (build, lint, check-refs, typecheck, tests). Overlays verified in Storybook across brands/modes. |
| 5 — Elements v1 | ✅ **Built 2026-11-30.** Base class, the §8.2 subset (+ tab/tab-panel), CEM, Storybook B, 13 tests including React parity and a dist import test. | ✅ Visual parity: the Badge matrix is pixel-identical to React across brands/modes, and the Button matrix differs only by spinner animation phase. |
| 6 — Agent layer + release | ✅ **Built 2026-11-30.** Generated DESIGN.md + README.agent.md slices, rule IDs, check:manifest, skills/agents, root guardrail scripts, `release:dry-run`, `.github/workflows/release.yml` (Changesets; publish only in the protected `npm-publish` environment). | ✅ Dry-run passes: every public package packs with npm (as `changeset publish` does) with no `workspace:` ranges, all export targets present, publint and attw clean. **GATE 2 is the requester's:** pick the npm scope (OQ-4), remove `"private": true`, set the `NPM_TOKEN` secret and environment reviewers, then merge the Changesets version PR. |

**GATE 0 APPROVED (2026-11-30):** the requester approved the palette v2 (crimson danger), the polished stickersheet (inventory, state matrix) and the naming conventions. Phase 1 (tokens) may start.

**Polish pass (2026-11-30):** the requester asked for professional polish on the atomic components, keeping the palette, theming, fonts and foundations. Every component was rebuilt on the §6.4 recipe after researching Chakra v3 and Tailwind Plus/Catalyst. New parts: ButtonGroup, InputGroup, Fieldset, choice cards, card slots, dialog icon / bar footer, toast actions, alert actions, tab counts, enclosed tabs and accordion, and three pagination patterns. Contrast is still 90/90 AA across all brands and modes. Gate 0 sign-off is now on this version of the stickersheet.

**Gate 0 palette status (2026-11-25):** the requester chose **Void Neon, Void Editorial and Void Signal** as the three first-party brands (§5.5). Nebula was dropped. It remains a good test case for a *consumer* brand in Phase 1. `stickersheet/palette.html` is now the brand sheet. It has a live brand × mode playground with a nested-brand demo, then each brand's ramps, roles, contrast table and samples in light and dark. **Palette approved 2026-11-25:** Signal is the default, and the AA adjustments are accepted. The remaining Gate 0 item is sign-off on the full stickersheet (`stickersheet/stickersheet.html`): component inventory, state matrix, and naming conventions.

## 12. Non-goals (v1)

- Migrating arcturus or deckvault onto Void DS. That is a separate follow-up spec, and those repos stay read-only here.
- iOS/Android token outputs, Tailwind integration, Figma sync, and an MCP server for the manifest (all candidates for v2).
- CSS Modules, CSS-in-JS, utility-class frameworks.
- Domain or app components.

## 13. Open questions

| ID | Question | Resolution |
|---|---|---|
| OQ-1 | Add a 4th public package, `@void-ds/css`, between tokens and React? | **RESOLVED 2026-11-23: yes** (§4.2). |
| OQ-2 | Web components: light-DOM vanilla, or Lit / shadow DOM? | **RESOLVED 2026-11-23: plain, lightweight light-DOM custom elements** (§8.2). |
| OQ-3 | Mode policy, and which palette is the default? | **RESOLVED 2026-11-23/25:** every brand ships light *and* dark. There are three first-party brands: Signal, Neon, Editorial (§5.5). **Default brand: Signal** (Neon may become the default later; switching the default only changes which brand is emitted on `:root`). The AA adjustments to Neon and Editorial are **approved**. |
| OQ-4 | npm scope, registry, Chromatic account | **DEFERRED.** Not blocking until Phase 6. Use `@void-ds/*` as a working name. |
| OQ-5 | Ship CJS as well as ESM? | **No**: Node ≥ 22 supports `require(esm)`. Revisit if a consumer needs CJS. |
| OQ-6 | Browser support floor? It decides whether `light-dark()`, `oklch()`, `color-mix()` and `@layer` need fallbacks. | Baseline 2024 (all four are supported natively). No PostCSS. |
| OQ-7 | Chromatic: which account/org, and is the project token available for CI? | Requester to provide. |
| OQ-8 | Fonts: self-host via `@fontsource`, or leave font loading to consumers? | Tokens name the families. An optional `@void-ds/css/fonts.css` loads them. |
| OQ-9 | License | MIT, matching arcturus packages. |
