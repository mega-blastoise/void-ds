# Void DS: agent guide

Void DS is a cross-project design system with three layers:
- DTCG tokens, built with Style Dictionary;
- framework-free component CSS;
- React (on Radix) and light-DOM web components that both render that CSS.

There are three first-party brands, **Signal** (the default), **Neon** and **Editorial**, each with light and dark modes.

**`SPEC.md` is the source of truth.** `SPEC-AGENTIC.md` is the approved plan for the agentic layer (phases A0–A7). Read the section that covers your task before changing anything. This file is the short version.

## Hard rules

1. **This repo is purely additive.** `~/dev/github-mega-blastoise/deckvault` and `~/dev/github-nicholasgalante1997/arcturus` are *read-only references*. Never modify them.
2. **Gates belong to the requester.** On 2026-11-30 the requester said to work through the phases autonomously. Still never publish to npm, or push to a remote, without an explicit request.
3. **No CSS modules.** Styling is plain CSS in cascade layers, driven by CSS variables and data attributes.
4. **Packages export built `dist/` only, never `.ts` source.** JS comes from `Bun.build` (bun / node / browser targets). Types come from a separate declaration-only `tsc` pass. ESM only.
5. **Every PR that touches a public package adds a changeset** (`bun run changeset`). Repo-only changes add `--empty`.
6. **Commit or push only when asked.**

## Current state

| Phase | Status |
|---|---|
| 0 Alignment | ✅ Gate 0 approved 2026-11-30: palette v2 (crimson danger), stickersheet, naming. Root scaffold done. |
| 1 Tokens | ✅ Built on `phase-1/tokens`: `packages/tokens` (DTCG + Style Dictionary, contrast gate, CLI). |
| 2 CSS | ✅ `packages/css`: component CSS, lint (`bun run lint`) and `check-refs`. |
| 3 React T1–T2 | ✅ `packages/react` (T1–T2) + `apps/storybook`. Chromatic is wired; it runs when the `CHROMATIC_PROJECT_TOKEN` secret exists. |
| 4 React T3–T4 | ✅ Overlays, navigation, feedback, VoidThemeProvider, portal theming. |
| 5 Elements | ✅ `packages/elements` + `apps/storybook-elements`. |
| A0 Knowledge v2 | ✅ `packages/knowledge`, metas v2 (intent/examples required), rules v2, 12 patterns, 6 decisions, voice guide. |
| A2 Enforcement | ✅ `@void-ds/lint` (eslint-plugin-void, app Stylelint config, check engine on oxc), `@void-ds/agent` (`void-ds check`, `--hook`), `<VoidAudit />`. Rules v2 now 25 (`KNOWN_TOKENS`, `MANIFEST_PROPS`). |
| A4 MCP | ✅ `@void-ds/mcp` (hand-rolled JSON-RPC 2.0, no SDK; stdio + loopback HTTP): 10 read-only tools, `void://` resources, 3 prompts, `--repo` contributor tools; `void-ds mcp` alias. Eval margin pending the micro-baseline. |
| Gap components | ✅ Table, EmptyState, Skeleton, AppShell, UnstyledButton; Nav font/height vars. The four gap patterns use them and list no gaps. |
| A3 Delivery | ✅ `void-ds init` (Claude Code, Codex, Cursor; `--check`, `--hooks`), 6 skills in `packages/agent/skills` + Claude Code plugin, T0 steering block, Google-spec DESIGN.md (+ per brand, linted), docs `llms.txt` / `.md` pages; budgets in `bun run check`. |
| A1 Eval harness | ✅ Harness built: `evals/` (`bun run eval`), 40 tasks with references, 6 conditions, Claude Code + Codex adapters, deterministic scoring, `selftest`. **No live runs yet:** the v0 baseline needs the requester's OK (`--live` spends tokens). |
| A5 Verification | ✅ `void_preview` (headless local Chrome, hand-rolled CDP, axe + untokened colours + screenshot per brand × mode, `ui://void-ds/preview` MCP App), verify loop in `void-ds-build` + steering, Storybook MCP (`/mcp` on `storybook dev`), eval render metric + strict clean. Fixed: page-background guidance, NavLinkCount contrast (gate now 24 pairs). Cursor eval adapter deferred. |
| A6 Generative UI | ✅ `@void-ds/prev`: 10 fragments for `@bundt/prev` 0.3 (Zod-defaulted props, parsed data, Void shell states), `VoidFrame` layout map + `frame.css`, frame theme (`voidFragments({ brand, mode, css })`, `renderVoidFrame`), `fragments.json` in `void://catalog`, `void_preview({ prev })`. Upstream proposals in `packages/prev/UPSTREAM.md`. |
| A7 Learning loop | ✅ Tooling: opt-in agent log (`void-ds mcp --log`, `init --log`), `void-ds report` (gaps, rules to promote, confusing APIs), migrations in knowledge + `void-ds migrate` codemod, `void-ds drift`, `eval curate` (held-out excluded), `eval gate` (in `release.yml`, `--allow-missing` until a baseline), agents `void-migrator` / `void-drift-scout` / `void-curator`. **Exit cycle needs live eval runs (owner's OK).** |
| 6 Agent layer + release | ✅ DESIGN.md (generated), skills/agents, check:manifest, release dry-run + workflow. Gate 2 (real publish) is the requester's. |

Component CSS lives in `packages/css/src/components/*.css`. The stickersheet pages load `packages/css/dist/void.css`, so run `bun run build` before opening them.

| File | Role |
|---|---|
| `packages/tokens/src/**/*.tokens.json` | **Token sources.** Brands, palettes, roles. Edit here, then run `bun run build`. |
| `stickersheet/force-states.css` | **Generated** from `packages/css/dist/void.css`. Run `bun run build && bun run stickersheet:states` after editing component CSS. |
| `stickersheet/palette.html` | Brand sheet with a live WCAG table (must stay 100% AA). Reads `packages/tokens/dist`, so build first. |
| `stickersheet/stickersheet.html` | Every component × variant × state. Use `?brand=&mode=&only=id,id` to filter. |
| `packages/knowledge/{patterns,decisions,content}/*.md`, `src/rules.ts` | **Knowledge v2** (SPEC-AGENTIC §3): patterns, decision records, the voice guide, rules v2. The docs site, DESIGN.md and (from A4) the MCP server all read these. `bun run check:manifest` validates every cross-reference. |
| `apps/docs/content/**/*.md` | **Docs copy.** Markdown pages; ```` ```demo file/Export ```` and ```` ```api Name ```` fences pull live demos (`apps/docs/src/demos`) and manifest API tables. New component → add a page + api block (the docs tests enforce it). |

## Conventions (SPEC §5.2, §6.2)

**Token tiers:**
- `--void-ref-*` are primitives.
- `--void-sys-*` are semantic roles, and the only brand override surface.
- `--void-{component}-*` are each component's public vars.

**Component CSS** reads only its own `--void-{component}-*` vars.

**States:**
- Variants and persistent states (`data-state="checked"`, `aria-current`) re-assign **public** vars.
- Transient states (`:hover`, `:active`, `:focus-visible`) write **private** `--_void-*` vars, registered with `@property { inherits: false }`.
- Properties read `var(--_void-x, var(--void-x))`.
- Pseudo-elements can't read private vars, so set those properties directly.

**Selectors:**
- `.void-{block}` and `.void-{block}__{part}`.
- Variant, size, tone and shape are `data-*` attributes.
- Behavior state uses Radix's own attributes (`data-state`, `data-disabled`, `data-highlighted`, `data-orientation`, `data-side`).

**Cascade layers:** `void.reset, void.tokens, void.themes, void.base, void.components, void.utilities`. Consumer CSS is unlayered and always wins.

**Tones:** `data-tone` is accent, neutral, info, success, warning or danger, read through `--void-tone-*`. Never hard-code a status color.

**Colors:**
- Never introduce a new hue in a component.
- Derived roles (`hairline`, `fill-hover`, `surface-raised`/`overlay`/`selected`, `field`) are mixed from brand roles per brand.
- Any palette change must keep the contrast gate green. `bun run build` fails otherwise. It checks 24 pairs × brand × mode, and `palette.html` shows the same table live.

**Brands never fork components.** A brand changes only sys tokens, plus the personality tokens in SPEC §5.5.1.

## Commands

```sh
bun install                    # workspace install (exact versions, bunfig.toml)
bun run build                  # turbo: tokens → css → react/elements → storybook
bun run typecheck | test | check
bun run stickersheet:states    # regenerate stickersheet/force-states.css
bun run check:manifest         # meta + story per component, every state has a story
bun run check:void             # void-ds check on apps/docs and every story (part of `bun run check`)
node packages/agent/dist/cli.js check <path> [--fix]   # lint any app code against the rules
node packages/mcp/dist/cli.js --repo .                 # MCP server in contributor mode (stdio)
node packages/agent/dist/cli.js init --dry-run         # what void-ds init would write in an app
bun run eval --condition t0 --agent claude             # eval dry run (prints commands); --live runs agents, needs the requester's OK
bun run eval selftest                                  # every eval reference scores clean (strict, in Chrome)
bun run eval gate baseline release                     # release gate: fail on any eval regression
bun run eval curate <labels> --agent-report r.json     # curator brief (held-out excluded)
node packages/agent/dist/cli.js report|drift|migrate   # the learning loop in a consumer app
bun run --cwd apps/storybook dev                       # Storybook at :6006, its MCP server at :6006/mcp
bun run docs:design            # regenerate DESIGN.md / README.agent.md (CI runs --check)
bun run docs:dev               # docs site at http://localhost:4321 (rebuilds on change)
bun run release:dry-run        # pack + validate every public package
bun run changeset              # record a release note for a public package
```

## Layout

See SPEC §4.1. `packages/{tokens,css,react,elements,lint,mcp,agent,prev}` are public (published to npm at one shared version; `"private": true` came off at Gate 2). `packages/{build,knowledge,tsconfig}` are internal. `packages/lint/check-refs.ts` and `@void-ds/lint/stylelint` are internal gates for Void's own CSS. `apps/storybook*` arrive in Phase 3; `apps/docs` is the docs site (SPEC §10.4). Skills are written in `packages/agent/skills`; `.claude/skills` holds generated copies (SPEC-AGENTIC §4.5).
