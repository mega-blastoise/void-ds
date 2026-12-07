# Void DS: agentic design system spec

**Status:** v0.2, **Gate A approved 2026-11-30**. A0–A7 are built (see the "As built" notes); A7's exit cycle needs live eval runs. The A1 baseline and the A4/A5 eval margins wait on live runs.
**Builds on:** `SPEC.md` (v0, phases 0–6 shipped). Where this document conflicts with `SPEC.md` §9 (agent layer), this document wins once it is approved.

---

## 1. What "agentic" means here

A design system is **agentic** when an AI agent can do three things with it, at a cost that's acceptable and without a human translating:

1. **Know** what the system offers and when to use each part.
2. **Act** by producing UI that follows the system.
3. **Check** its own work against the system, then fix what's wrong.

The fourth property is what turns a design system that merely *supports* agents into one that *is* agentic:

4. **Learn.** The system watches where agents fail and closes those gaps, with humans deciding and agents enforcing.

Void DS v0 already has most of the *Know* layer, plus part of *Check*:

- Typed component metas compile to `void.manifest.json`.
- `DESIGN.md` is generated, and CI fails if it drifts.
- Every package ships a `README.agent.md`.
- There are 15 rules with stable IDs.
- Two skills and two agents ship with the repo.
- The contrast gate, `check:refs`, Stylelint and `check:manifest` exist.

What's missing:
- delivery that's cheap and on demand;
- deterministic checks that run on *consumer* code, not just this repo;
- a self-verification loop for agents;
- composition-level knowledge (patterns, content, intent);
- measurement.

This spec adds those.

### 1.1 Design principles

| # | Principle | Consequence |
|---|---|---|
| P1 | **One source, many projections.** Knowledge is authored once, as typed data next to the code. Every agent-facing artifact is generated from it. | No hand-written agent docs. Every projection has a `--check` drift gate, the same as `DESIGN.md` today. |
| P2 | **Pull, don't push.** Keep always-on context tiny and fetch everything else on demand. | A token budget per delivery tier (§4). MCP and skills carry the detail. |
| P3 | **Enforce with code, not prose.** A rule that a machine can check is a lint rule, not a sentence. | Every rule either names a deterministic check or is explicitly marked as judgement. |
| P4 | **Import, never re-implement.** Agents must compose real Void components, not recreate them from a description. | Projections describe *usage*, not internals. A check catches re-implementation. |
| P5 | **Closed vocabulary for generation.** Agents compose only catalog components, sys tokens and tones. | Generative-UI catalogs and `validate` reject anything outside the vocabulary. |
| P6 | **Measure before and after.** Every agentic feature has to move an eval metric. | The eval harness lands *before* the MCP server (phase A1). |
| P7 | **Humans decide, agents enforce.** Token, brand, rule and new-component decisions stay human-gated. | Contribution agents open PRs that list their uncertainties, and they never merge. |

### 1.2 What the research says (summary; sources in §12)

- **On-demand context beats one big file.** Atlassian measured a login-screen task under four context conditions:
  - its MCP server and its skill each reached about **80%** design-system coverage;
  - `DESIGN.md` alone reached about **30%**, and used about **92% more tokens** than MCP, with much higher variance between runs;
  - with no context, coverage was about **5%**.

  `DESIGN.md` had to be cut to fit, and it pushed agents to *re-create* components instead of importing them. Atlassian's recommendation: use MCP or skills, plus lint rules that cost no tokens, and keep `DESIGN.md` for prototyping, design-tool interop and adaptive theming.
- **`DESIGN.md` is now a published spec.** Google Labs open-sourced it in April 2026 (version `alpha`). It has YAML tokens plus ten ordered prose sections: Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Motion, Voice & Content, Components, and Do's and Don'ts. Ours predates it and doesn't follow it.
- **The MCP shapes that work** come from several systems:
  - **Storybook MCP** has three toolsets: docs (`docs-list` / `docs-show`), development (stories-changed, preview) and testing (`test-run` with accessibility). Its "self-healing loop" has the agent fix failures and rerun the tests.
  - **shadcn MCP** lets agents browse, search and install items from a registry.
  - **daisyUI Blueprint** serves component specs, Figma-to-code, and a *Quality Inspector* that makes the model fix the issues it finds.
  - **Figma MCP** provides `create_design_system_rules` (generates a project rules file) and Code Connect (points agents at the real component rather than a lookalike).
- **Narrow skills, explicit uncertainty.** 1Password found that narrow skills beat a broad one. Their agents' PRs name the decisions the agent was unsure of, and the team tracks how often a PR needs a rewrite.
- **Generative-UI protocols constrain output to a catalog:**
  - **A2UI v0.9** (Google): the agent sends declarative JSON and the client renders it from a pre-approved component catalog.
  - **json-render** (Vercel): a Zod catalog, a registry and a JSON spec.
  - **MCP Apps** (stable since 2026-01-26): interactive `ui://` resources rendered in sandboxed iframes inside the chat.
- **Distribution standards:**
  - Agent Skills (`SKILL.md`, now an open standard under the AAIF) is portable across Claude Code, Codex, Cursor, Copilot and others.
  - Claude Code plugins bundle skills, MCP servers and hooks as one install.
  - `llms.txt` plus a Markdown version of each page is the common pattern for docs.
- **Lint for design drift exists, but the space is young.** Deslint (ESLint plus MCP) flags arbitrary colours. There is no established benchmark for design-system compliance, so we build our own fixtures.

---

## 2. Architecture

```
                         ┌───────────────────────── L0 KNOWLEDGE (authored, typed) ─────────────────────────┐
                         │ tokens (DTCG) · component metas v2 · rules v2 · patterns · content · decisions   │
                         └──────────────────────────────┬──────────────────────────────────────────────────┘
                                                        │ generators (each with --check)
      ┌───────────────────────┬─────────────────────────┼──────────────────────────┬──────────────────────────┐
L1 DELIVERY            L2 ENFORCEMENT             L3 VERIFICATION             L4 GENERATIVE UI           L5 LEARNING
steering snippets      eslint-plugin-void         void_preview (render,       @void-ds/prev               eval harness
skills (agentskills)   stylelint (exists)         axe, screenshot)            (fragments on              MCP miss log
@void-ds/mcp           void-ds check (SARIF)      Storybook test-run          @bundt/prev)               violation stats
DESIGN.md (Google)     post-edit hook             MCP Apps preview            frame theme+layouts        drift + migration agents
llms.txt + .md pages   runtime dev audits                                                               contribution loop
```

Packages:

| Package | Public? | Contents |
|---|---|---|
| `@void-ds/knowledge` (internal) | no | The L0 schemas (TypeScript and JSON Schema), loaders and the generators for every projection. Replaces `scripts/docs-design.ts` and `scripts/rules.ts`. |
| `@void-ds/mcp` | **yes** | The MCP server (§6) as its own library: `createVoidMcpServer()` for embedding, plus a `void-ds-mcp` bin (stdio). Ships the projected knowledge as JSON, so it works offline. Local only for now (AQ-1). |
| `@void-ds/agent` | **yes** | The `void-ds` CLI (`init`, `check`, `preview`, `migrate`, and `mcp`, which delegates to `@void-ds/mcp`) and the bundled skills. |
| `@void-ds/lint` | **becomes public** | `eslint-plugin-void`, the Stylelint config, and the shared rule engine used by `check` and by MCP's `void_validate`. |
| `@void-ds/prev` | yes (A6) | A Void fragment pack and theme for `@bundt/prev` (§7.2): data-bound fragments built from `@void-ds/react`, layouts on Void primitives, and frame-level brand and mode. |
| `plugins/void-ds/` (repo) | — | A Claude Code plugin: skills, `.mcp.json` and a post-edit hook. |

---

## 3. L0: Knowledge model v2

Everything in this section is TypeScript with a matching JSON Schema, lives next to the thing it describes, and is validated in CI.

### 3.1 Component metas v2 (extends `*.meta.ts`)

New fields, all optional unless marked:

```ts
intent: {
  purpose: string;              // REQUIRED. The user problem it solves ("Confirm an irreversible action")
  useWhen: string[];            // situations
  avoidWhen: { when: string; use: string }[];   // "transient confirmation" → Toast
  alternatives: string[];       // sibling components agents confuse it with
};
composition: {
  requires?: string[];          // e.g. Toast needs ToastProvider; Tooltip needs TooltipProvider
  slots: Record<string, { accepts: string[]; required?: boolean }>;   // CardHeader accepts CardTitle, CardDescription
  commonWith: string[];         // Field ↔ Input/Select/Textarea
};
content: {                      // voice rules local to this component
  label?: string;               // "Verb-first, sentence case, ≤3 words: 'Delete project'"
  examples: { good: string; bad: string; why: string }[];
};
examples: string[];             // ids into apps/docs/src/demos ("button/Variants"). One source for docs and agents.
antiPatterns: { id: string; description: string; detect?: RuleRef }[];
deprecated?: { since: string; replacedBy: string; codemod?: string };
tokens: { reads: string[] };    // generated: the sys roles each comp var resolves to (impact analysis)
```

`check:manifest` grows to require:
- `intent.purpose` and at least one `examples` id per component;
- every `avoidWhen.use` and `alternatives` entry names a real component or pattern.

### 3.2 Rules v2 (replaces `scripts/rules.ts`)

```ts
interface Rule {
  id: string;                       // stable, never renumbered (existing 15 keep their ids)
  level: 'MUST' | 'MUST_NOT' | 'SHOULD' | 'SHOULD_NOT';    // RFC 2119 (was ALWAYS/NEVER/PREFER)
  scope: ('app' | 'component-css' | 'tokens' | 'brand' | 'content' | 'a11y')[];
  text: string;                     // one sentence
  rationale: string;                // why. Agents cite it, reviewers read it.
  check:                             // P3: how a machine finds a violation
    | { kind: 'eslint' | 'stylelint'; rule: string }
    | { kind: 'gate'; command: string }         // contrast, check:refs
    | { kind: 'axe'; rule: string }
    | { kind: 'judgement' };                   // explicitly not automatable → reviewer agent
  fix?: string;                     // a short, imperative fix hint, returned by validate
  examples: { bad: string; good: string }[];
  steering?: number;                // rank for the always-on snippet (§4.1). Lower = more important.
  since: string; deprecated?: string;
}
```

**New rules** (initial list; IDs are proposals):

| ID | Level | Check |
|---|---|---|
| `IMPORT_NOT_REIMPLEMENT` | MUST_NOT | eslint: raw `<button>`, `<dialog>`, `role="tab"`… when a Void equivalent exists, or a `className` containing `void-` on a non-Void element |
| `NO_RAW_SPACING` | SHOULD_NOT | eslint (in style objects) + stylelint (app CSS): px/rem literals for gap, padding or margin → `--void-sys-space-*` |
| `TOKEN_ROLE_MATCH` | MUST_NOT | eslint: a status role used for non-status UI, or a chart/categorical role used for status (the failure the Deslint author measured) |
| `ONE_PRIMARY_PER_VIEW` | SHOULD | eslint heuristic (more than one solid `Button` in one component file) → warning |
| `DIALOG_HAS_TITLE` | MUST | eslint + axe |
| `LABEL_VERB_FIRST` | SHOULD | content lint (buttons and menu items): verb-first, sentence case |
| `ERROR_SAYS_FIX` | SHOULD | judgement: an error message says what happened and how to fix it |
| `PROVIDERS_AT_ROOT` | MUST | eslint: `useToast`/`Tooltip` without `ToastProvider`/`TooltipProvider` in the app tree (best effort) |

### 3.3 Patterns (new: `knowledge/patterns/*.md`)

Patterns are compositions above the component level. They're the biggest gap in v0, and what shadcn "blocks" and Atlassian's guidance cover. Each pattern is a Markdown file with frontmatter:

```yaml
id: destructive-confirmation
title: Destructive confirmation
intent: Prevent irreversible loss while keeping the happy path fast.
components: [AlertDialog, Button, DialogIcon]
rules: [DESTRUCTIVE_CONFIRM, LABEL_VERB_FIRST]
demo: patterns/DestructiveConfirm      # live in apps/docs, sliced source = the recipe
variants: [react, elements, html]
```

Starting set of 12:
- form with validation
- settings page
- destructive confirmation
- empty state
- loading and skeleton
- error page
- data table toolbar (filter, search, pagination)
- auth / login
- dashboard header
- navigation shell (sidebar, header, theme switcher)
- notification feedback (toast vs alert decision)
- long-form article (Editorial)

Each pattern is a docs page, a `void_pattern` MCP result and an eval task (§8). All three come from one file.

### 3.4 Content and voice (new: `knowledge/content/*.md`)

Voice principles, capitalisation, button and menu labels, error, empty and confirmation copy, numbers and dates. This maps to `DESIGN.md`'s "Voice & Content Strategy" section. It also feeds the `content` field in metas and the content lint (§5.1).

### 3.5 Decisions (new: `knowledge/decisions/NNNN-*.md`)

Lightweight ADRs (context, decision, consequences) for choices agents tend to second-guess: why danger is crimson, why there are no CSS modules, why rose is the hover signature, why light DOM. Rules link to decisions, so `rationale` stays one line.


### 3.6 As built (A0)

- **`packages/knowledge`** (internal, private) holds:
  - `src/types.ts`, `src/rules.ts` (rules v2), `src/frontmatter.ts`, `src/load.ts`, `src/validate.ts`, `src/inputs.ts`;
  - `src/cli.ts` (`check`, `build`, `design`) and `src/generate-design.ts` (moved from `scripts/docs-design.ts`);
  - `patterns/`, `content/`, `decisions/`, and `schemas/knowledge.schema.json`.
- **Paths:** patterns, content and decisions live under `packages/knowledge/` instead of a top-level `knowledge/`, so turbo caches them with the package.
- **Build:** `bun run --cwd packages/knowledge build` writes `dist/knowledge.json` (about 73 KB). It contains the rules, patterns, decisions and content (each with its Markdown body and source path), each component's v2 slice plus `tokens.reads` (the `--void-sys-*` tokens its stylesheet reads, extracted at build time instead of stored on the meta), and `gaps`.
- **Metas v2:** `intent` and `examples` are **required** on `ComponentMeta`, so TypeScript forces every new component to declare them. All 39 metas are filled. `composition`, `content`, `antiPatterns` and `deprecated` are optional. `manifest.schema.json` gained the same fields.
- **Rules v2:** 23 IDs (the 15 from v0 plus 8 new), with RFC 2119 levels.
  - `checks` is an **array**, because several rules have both a Stylelint and an ESLint check.
  - A check that's specified but not built carries `phase: 'A2'`.
  - `ONE_PRIMARY_PER_VIEW` turned out to duplicate `PRIMARY_ONCE`. It's kept as **deprecated**, so the ID is never reused.
  - `steering` ranks 0–9 pick the T0 rules.
- **Patterns:** 12. Each pattern's `demo` is a live export in `apps/docs/src/demos/patterns.tsx`, and its body must show that demo.
- **Gaps found by writing the patterns:** no `Table`, no `EmptyState`, no `Skeleton`, no shell/sidebar layout. The A2 check pass surfaced two more: no unstyled button for custom triggers, and no Nav font variables. All were closed on 2026-12-04 (Table, EmptyState, Skeleton/SkeletonText, AppShell, UnstyledButton, `--void-nav-font-size`/`-font-weight`/`-min-height`), and `knowledge.json` `gaps` is now empty. New gaps go in pattern frontmatter the same way.
- **Content and decisions:** one content guide (`voice`) and six decisions (0001–0006).
- **`check:manifest` v2:** `bun run check:manifest` now runs the v0 checks plus `knowledge check`, which validates cross-references between rules, decisions, patterns, components, `@void-ds/react` exports and docs demos. A test suite (`packages/knowledge/test`) mutates the graph to prove each class of error is caught.
- **Docs site:** it now renders the knowledge from the same files, with no copies (P1):
  - Patterns, Decisions, Content and voice, and a Rules page (a ```` ```rules ```` fence);
  - pattern pages list linked components, rules and known gaps;
  - component API sections show intent, "use something else" links, requirements and common mistakes.

---

## 4. L1: Delivery tiers

Each tier has a **token budget**, enforced by the generator's `--check` (P2).

| Tier | Artifact | Loaded | Budget | Contents |
|---|---|---|---|---|
| T0 steering | Block written by `void-ds init` into the consumer's `AGENTS.md` / `CLAUDE.md` / `.cursor/rules/void.mdc` / `.github/copilot-instructions.md` | Always | **≤1.2k tokens** | Setup facts, the top ~10 rules by `steering` rank, and "for anything else, call the `void_*` MCP tools or load the `void-ds-build` skill" |
| T1 skills | Agent Skills (`SKILL.md` folders) | When the task matches | ≤5k tokens each, with references loaded lazily | Narrow workflows (§4.2) |
| T2 MCP | `void-ds mcp` | Per call | ≤4k tokens per response; paginate past that | Everything (§6) |
| T3 portable | `DESIGN.md` (Google-spec conformant) + `llms.txt` + `llms-full.txt` + per-page `.md` | Explicitly | `DESIGN.md` ≤ 20k tokens | Prototyping, design tools, agents without MCP |

### 4.1 `void-ds init` (consumer setup, like Figma's `create_design_system_rules`)

`init` inspects the consumer project (framework, React or elements, Bun or Node, which agents are configured) and does five things:
1. Writes T0 steering into the matching agent files, between `<!-- void-ds:begin v1 -->` and `<!-- void-ds:end -->` markers so it can be updated idempotently.
2. Registers the MCP server (`.mcp.json`, Cursor's `mcp.json` and so on).
3. Installs the skills (as a Claude Code plugin, or copies them into `.claude/skills` / `.agents/skills`).
4. Adds `eslint-plugin-void` to the ESLint config, if one exists.
5. Optionally adds the post-edit hook (§5.3).

`init --check` reports drift after an upgrade.

### 4.2 Skills (Agent Skills standard; replaces the current two)

| Skill | For | Notes |
|---|---|---|
| `void-ds-build` | Build or modify UI in a consumer app | Pattern-first: search patterns → components → `validate` → `preview` |
| `void-ds-review` | Review a diff for Void compliance | Runs `check` and adds judgement-rule review; outputs findings with rule IDs |
| `void-ds-migrate` | Upgrade across versions | Uses `deprecated.replacedBy` and the codemods |
| `void-ds-brand` | Create or tune a brand | Wraps the tokens CLI; contrast gate mandatory |
| `void-ds-contribute` | Change Void DS itself (this repo) | Keeps the current content; adds the uncertainty section to PRs |
| `void-ds-a11y` | Accessibility audit of a screen | axe through `preview`, plus the keyboard maps from metas |

The skills ship in `@void-ds/agent/skills`, and in the Claude Code plugin with the MCP config and the hook.

### 4.2.1 Agent targets (AQ-2: Claude Code, then Codex, then Cursor)

`void-ds init --agent claude|codex|cursor` (default: detect) writes the following:

| | Claude Code (tier 1) | Codex (tier 1) | Cursor (tier 2) |
|---|---|---|---|
| T0 steering | `CLAUDE.md` (an `@AGENTS.md` import) + `AGENTS.md` block | `AGENTS.md` block (Codex reads it from the root and from subdirectories) | `.cursor/rules/void.mdc` (`alwaysApply`) |
| Skills | Claude Code plugin `void-ds` (skills, `.mcp.json`, hooks), or `.claude/skills/` | `.agents/skills/void-ds-*/SKILL.md`, each with an `agents/openai.yaml` that declares the `@void-ds/mcp` dependency | Not native: referenced from the rule file |
| MCP | `.mcp.json` → `bunx @void-ds/mcp` | `.codex/config.toml` → `[mcp_servers.void-ds]` | `.cursor/mcp.json` |
| Post-edit hook (§5.3) | `PostToolUse` in the plugin's `hooks/hooks.json` | `hooks.json` / `[hooks]` in `.codex/config.toml`. Codex hooks are marked experimental and only load in a trusted project, so this is opt-in with `--hooks`. | None; rely on ESLint in the editor |
| Eval adapter (§8.1) | A1 | A1 | A5 |

The skills are written once against the Agent Skills standard. Claude-only frontmatter is generated into the plugin copy, and Codex's `openai.yaml` is generated alongside, so there's no hand-maintained fork per agent.

### 4.3 `DESIGN.md` → Google spec conformance

The generator emits the ten standard sections, with tokens in YAML under the spec's keys (`colors`, `typography`, `rounded`, `spacing`, `motion`, `components`) for the default brand and mode. Two kinds of content don't fit the spec:
- **Brand × mode tables** go under spec-compatible groups (`colors.light`, `colors.dark`) and per-brand files: `DESIGN.signal.md`, `DESIGN.neon.md`, `DESIGN.editorial.md`.
- **Void-only data** (tones, rule IDs) goes in an appendix section, which the spec allows for unknown sections.

CI runs the official `@google/design.md` linter as well as our drift check. Per Atlassian's result, `DESIGN.md` is positioned for prototyping and design tools, not as the primary agent context.

### 4.4 Docs site projections (`apps/docs`)

The copy is already Markdown, so these projections are nearly free:
- `/llms.txt`: an index with one-line summaries.
- `/llms-full.txt`: all pages concatenated, with API blocks expanded to Markdown tables.
- `/<page>.md` per page, with `demo` fences replaced by the demo source.
- `Accept: text/markdown` content negotiation in the dev server and any host that supports it.

### 4.5 As built (A3)

- **Skills** are hand-written in `packages/agent/skills/<name>/SKILL.md` (Agent Skills format: `name`, `description`): `void-ds-build` (replaces `void-ds-consume`), `-review`, `-migrate`, `-brand`, `-a11y` and `-contribute`. `void-ds-contribute` is repo-only: `init` and the plugin skip it.
- **Generated** by `bun run docs:design` (`packages/knowledge/src/generate-agent.ts`), checked by `--check`:
  - `packages/agent/steering.md`: the T0 block (setup, MCP-first workflow, the top 10 rules by `steering` rank), about 700 tokens.
  - `skills/*/agents/openai.yaml` for Codex (interface, policy, an `mcp` tool dependency on `void-ds`).
  - `packages/agent/plugin/`: the Claude Code plugin (`.claude-plugin/plugin.json`, consumer skills, `.mcp.json`, `hooks/hooks.json` with the post-edit check).
  - `.claude/skills/*` (this repo's copies) and `packages/react/agent/SKILL.md` (`void-ds-build`).
- **Budgets** (`packages/knowledge/src/budget.ts`, about 3.5 characters per token): steering ≤ 1.2k, each SKILL.md ≤ 5k, DESIGN.md ≤ 20k. Every rule ID a skill or the steering block cites must be an active rule. All run in `bun run check`.
- **DESIGN.md** follows Google's DESIGN.md spec (alpha): `colors` (light names, `-dark` twins), `typography`, `rounded`, `spacing` and `components` for the default brand, then Overview → Colors → Typography → Layout → Elevation & Depth → Shapes → Components → Do's and Don'ts, with Brands, Tones and the Agent Prompt Guide as appendix sections. `DESIGN.<brand>.md` repeats the tokens and foundations per brand. Every component colour pair is checked by the official linter (`@google/design.md` 0.4.0, a dev dependency of `@void-ds/knowledge`); errors and warnings fail the check.
- **Docs projections:** the docs build writes `/<page>.md` (demo fences → source, api fences → Markdown tables, rules fences → rules), `/llms.txt` and `/llms-full.txt`. The dev server answers `Accept: text/markdown` with the page's Markdown.
- **`void-ds init`** (`packages/agent/src/init.ts`): detects agents (CLAUDE.md/.claude/.mcp.json → Claude Code; .codex/.agents or a user-written AGENTS.md → Codex; .cursor → Cursor; none → Claude Code + Codex), picks `bunx` when the app has a Bun lockfile, and writes the steering block between markers, MCP entries merged by name, skills, and with `--hooks` the Claude Code post-edit hook. It prints, never writes, the ESLint lines and Codex hook advice. `--check` exits 1 on drift; `--dry-run` lists changes. Tested for idempotency on three fixture apps (`packages/agent/test/fixtures`).
- **Not yet:** a plugin marketplace entry for one-command install (the plugin directory is ready). (`void_preview` joined the build skill in A5.)

---

## 5. L2: Enforcement (zero tokens, deterministic)

### 5.1 `eslint-plugin-void`

The plugin implements every `check.kind: 'eslint'` rule. Each one reports its **rule ID**, a message, a `fix` hint and an autofix where safe:
- `no-raw-color` (style props, `sx`-likes and className arbitrary values)
- `no-raw-spacing`
- `import-not-reimplement`
- `icon-button-label`
- `dialog-has-title`
- `field-wiring`
- `tone-not-color`
- `no-private-vars`
- `providers-at-root`
- `label-verb-first` (content)
- `one-primary-per-view`

It's type-aware where needed, using the props from `void.manifest.json`, so it can flag an invalid enum value before TypeScript does in JS files.

### 5.2 `void-ds check`

One command runs ESLint (with the Void plugin), Stylelint (with the Void config), `check:refs` against the consumer's CSS, and optional axe. It outputs:
- `--format pretty` (humans);
- `--format json` (agents);
- `--format sarif` (GitHub code scanning).

MCP's `void_validate` calls the same engine on a snippet, so an agent sees exactly what CI will see.

### 5.3 Hooks

The plugin ships a `PostToolUse` hook for Claude Code (and the equivalent for other agents where possible):
- After an edit to `*.tsx|*.css`, it runs `void-ds check --changed --format json`.
- It feeds back only new violations, capped at about 20 lines, so the loop costs little.

### 5.4 Runtime dev audits (`@void-ds/react`, dev builds only)

`<VoidAudit />` (or `VOID_DS_AUDIT=1`) logs one-line warnings with rule IDs for problems static analysis can't see:
- inline `style` colours;
- missing providers;
- more than one `Button variant="solid"` visible per landmark;
- portals outside a `ThemeScope` whose theme differs from the trigger's.

These are stripped in production.

### 5.5 As built (A2)

- **One engine, no ESLint dependency at runtime.** TypeScript 7 has no JS API, and `@typescript-eslint/parser` needs `typescript <6.1`, so ESLint can't parse TSX in this repo without a second TypeScript. Instead:
  - the JSX rules are written in ESLint's `create(context)` format against plain ESTree + JSX nodes;
  - `void-ds check` and (from A4) `void_validate` run them on **oxc-parser** (native TS/TSX parsing, no `typescript` dependency);
  - the same rule objects ship as `eslint-plugin-void` (`@void-ds/lint/eslint`) for apps that run ESLint with any parser. A test runs both and asserts identical findings.
- **`@void-ds/lint`** (public at Gate 2):
  - 14 JSX rules: `import-not-reimplement`, `load-css-once`, `no-raw-color`, `known-tokens`, `manifest-props`, `tone-not-color`, `token-role-match`, `field-wiring`, `no-raw-spacing`, `one-primary-per-view`, `icon-button-label`, `dialog-has-title`, `no-private-vars`, `label-verb-first`;
  - `@void-ds/lint/stylelint-app` for consumer CSS: built-in colour and `!important` rules plus six plugins (`no-raw-spacing`, `no-ref-override`, `no-private-vars`, `known-tokens`, `token-role-match`, `no-fork-component-css`);
  - the internal config for Void's own CSS stays at `@void-ds/lint/stylelint`, and `check-refs.ts` stays the internal gate.
- **Self-contained data.** The build snapshots tokens, public CSS variables, React exports, manifest enums and rules v2 into `.generated/data.json` and bundles it, so the published package never reads the monorepo.
- **Two new rules:** `KNOWN_TOKENS` (invented `--void-*` names, with "did you mean") and `MANIFEST_PROPS` (prop values outside the manifest, such as `variant="primary"`). Both fail silently at runtime, which is why they are MUST.
- **Project-wide rules** (`LOAD_CSS_ONCE` across files, `PROVIDERS_AT_ROOT`) run only in `void-ds check`, which parses every file for facts but reports only on targets. Their knowledge checks say `gate: void-ds check`.
- **`@void-ds/agent`** (public at Gate 2) ships the `void-ds` bin (cac for commands, picocolors for human output; hook, JSON and SARIF output stay uncoloured) with `check`:
  - `--changed` reports only lines changed since git HEAD (untracked files: every line);
  - `--format pretty|json|sarif`, `--fix` (safe autofixes only), `--assume-void`, `--source`;
  - `--hook` reads a Claude Code `PostToolUse` or Codex `apply_patch` payload, checks only the edited file's changed lines, prints at most 20 findings and exits 2.
  - `init` (A3) will write the hook config.
- **Autofix:** spacing that lands exactly on the 4px scale becomes `var(--void-sys-space-N)`, in style objects (including multi-value strings) and in CSS (via Stylelint edit info). Nothing else autofixes: every other fix needs a decision.
- **Suppression:** `eslint-disable[-next-line] void/<rule> -- reason` works in both runners; CSS uses `stylelint-disable`.
- **`<VoidAudit />` and `auditDocument()`** are in `@void-ds/react` as a dev utility (`src/lib/audit.tsx`), not a component. They check:
  - inline-style colour literals;
  - more than one solid button per landmark;
  - unnamed buttons;
  - unnamed dialogs.
  - Not built: missing providers and portal theme drift, which the DOM can't show reliably; `PROVIDERS_AT_ROOT` is caught statically instead. In production builds (NODE_ENV) it does nothing.
- **Exit criterion met.** 118 lint tests (bad and good fixtures for every rule, ESLint parity, autofix, project rules, knowledge contract), 7 CLI tests and 6 audit tests pass. `bun run check:void` keeps `apps/docs` and every story clean, and is part of `bun run check`. Getting there:
  - **Real violations fixed in the repo:** 20 raw spacings (autofixed), a raw `<label>` → `Choice`, an "OK" label, off-scale docs spacing.
  - **Rule false positives fixed:** text content isn't style; `InputGroup` isn't a control; `Select` is labelled through `SelectTrigger`; `<details>` isn't an accordion re-implementation; `em` and hairline values aren't spacing; layout properties aren't forking; a spread may carry `variant`.
  - **Suppressed with a reason:** specimen rows, an avatar trigger, two Nav typography overrides.
- **Gaps surfaced:**
  - no unstyled button for custom triggers (avatar menus);
  - `Nav` has no font-size/weight variables.
- **Dependency graph:** `css`, `react` and `elements` dropped their unused `@void-ds/lint` devDependency (they call `../lint` by path), which would otherwise be a cycle now that `lint` builds from their output.

---

## 6. MCP server (`void-ds mcp`)

**Package:** `@void-ds/mcp` (AQ-1), a standalone library and bin. `void-ds mcp` in `@void-ds/agent` is a thin alias.

**Transport:** stdio (`bunx @void-ds/mcp`) is the supported transport. Streamable HTTP (`--http 127.0.0.1:7431`) is localhost-only, for tools that can't spawn processes. **No hosted endpoint** until you decide otherwise.

**Safety:** read-only by default. No tool writes files. Scaffolding returns code text, and the agent applies it.

**Runs offline:** all knowledge is bundled as JSON in the package. Responses are capped at about 4k tokens with a `cursor` for more (P2).

### 6.1 Tools (consumer mode)

| Tool | Input | Returns |
|---|---|---|
| `void_overview` | — | Brands and modes, setup, top rules (≈ the T0 block) |
| `void_search` | `query`, `kind?` (component, pattern, token, rule, doc) | Ranked hits matched on `intent.purpose` / `useWhen` / titles, each with a one-line why. Misses are logged (§8.2). |
| `void_component` | `name`, `sections?` | Props (with data attributes), slots and composition, states, keyboard and ARIA, do/don't, `avoidWhen`, CSS vars, `examples` with real source |
| `void_pattern` | `id`, `variant?` (react, elements, html) | The recipe: components, rules, and code sliced from the docs demo |
| `void_tokens` | `query` or `role`, `brand?`, `mode?` | Role names, CSS var, resolved hex and usage guidance |
| `void_choose_token` | `intent` (e.g. "error text on a card"), `brand?`, `mode?` | The recommended role, a contrast check against the implied background, and alternatives |
| `void_rules` | `scope?`, `ids?` | Rules v2 with rationale and examples |
| `void_validate` | `code`, `lang` (tsx, css, html), `framework?` | Violations `{ruleId, line, message, fix}`, the same engine as `check` |
| `void_contrast` | `fg`, `bg` (roles or colours), `brand`, `mode` | WCAG ratio and pass/fail, with the gate's compositing |
| `void_preview` | `code` (tsx, or a `@bundt/prev` composition request), `brand`, `mode`, `viewport?` | Rendered with the real package, then: an axe report, a screenshot (PNG resource), the computed tokens used, and validate results. Returns an **MCP Apps `ui://` resource** when the host supports it (§7). |
| `void_migrate` | `from`, `to` | Ordered steps, codemod commands, renamed APIs |

### 6.2 Resources and prompts

- **Resources:**
  - `void://overview`
  - `void://rules`
  - `void://components/{name}`
  - `void://patterns/{id}`
  - `void://tokens/{brand}/{mode}`
  - `void://design.md`
  - `void://catalog` (fragment and component catalog for `@void-ds/prev`)
- **Prompts:**
  - `build-screen` (a description becomes pattern → components → validate → preview)
  - `review-diff`
  - `new-brand`

### 6.3 Contributor mode (`--repo`, only inside the void-ds monorepo)

These tools add impact analysis and gates for changing the system itself:
- `void_impact {component|token}`: affected stories, docs pages, elements, brands and contrast pairs;
- `void_gate {name}`: runs the contrast, refs, manifest, design or docs gate and returns structured failures;
- `void_story_states {component}`: missing state stories.

These close the loop for the `void-implementor` and `void-reviewer` agents. We also enable Storybook's own MCP (manifest flag; React only) for `docs-show` and `test-run`, and don't re-implement those.

### 6.4 As built (A4)

- **Package:** `@void-ds/mcp`, with a hand-rolled protocol layer in `src/rpc/` (no MCP SDK), in the style of evergreen-terrace's `mcp-core` and competitive-tcg-data's MCP handler: `jsonrpc.ts` (JSON-RPC 2.0 messages and error codes), `mcp.ts` (`McpServer`: `registerTool` / `registerResource` / `registerPrompt` and a stateless `dispatch(message)` for initialize, ping, tools, resources and prompts; tool input schemas are zod, advertised with `z.toJSONSchema`; bad arguments come back as `isError` results so the model can retry) and `stdio.ts` (newline-delimited, concurrent). Protocol versions 2025-11-25 back to 2024-11-05. Runtime dependencies: zod, `@void-ds/lint`, cac, picocolors. `createVoidMcpServer({ repo?, missLog? })` and the `void-ds-mcp` bin (cac). `void-ds mcp` in `@void-ds/agent` calls the same `main()`.
- **Knowledge snapshot:** `scripts/gen-data.ts` writes `.generated/data.json` (≈ 400 KB), which Bun.build inlines into `dist/`. It contains:
  - the manifest plus knowledge v2 per component, with its CSS variables and example sources;
  - rules (deprecated ones dropped), patterns, decisions, content and gaps;
  - global and sys tokens, sys colours resolved per brand × mode, and the contrast-gate pairs;
  - the docs pages and `DESIGN.md`.
  Recipes are sliced from the docs demos with oxc: the exported function, the file-level helpers it uses, and only the imports it needs. The `html` variant is the demo rendered with `renderToStaticMarkup`.
- **Tools:** all of §6.1. `void_preview` arrived in A5 (§7.1.1).
  - Answers are Markdown (cheaper in tokens than JSON), except `void_validate`, which returns JSON.
  - Each answer is capped at 14,000 characters (≈ 4k tokens) and ends with a `cursor` when there is more.
  - `void_search` is a weighted keyword index (intent fields first, plus a phrase boost) with a one-line "why" per hit. It appends misses to `$VOID_DS_MCP_LOG` when that is set.
  - `void_choose_token` encodes TOKEN_ROLE_MATCH: it works out the use (text, on-solid, background, border, solid, hover or focus), the tone and the implied surface, then checks contrast.
  - `void_contrast` composites in 8-bit sRGB over the brand's `surface-0`, the same as the tokens gate. A test checks it against `contrast.json`.
  - `void_validate` runs `@void-ds/lint` with `assumeVoid` (snippets often have no imports). HTML is checked through its `<style>` blocks and `style=""` attributes.
  - `void_migrate` reports that there are no breaking releases yet; `data.migrations` is the place to add them.
- **Resources:** §6.2, plus `void://docs/{path}`. `void://catalog` lists components, patterns and (from A6) the `@void-ds/prev` fragments.
- **Prompts:** `build-screen`, `review-diff` and `new-brand`.
- **Contributor mode** (`--repo`):
  - `void_impact` follows the shared `--void-tone-*` slots, so a tone token change reaches every component that takes a tone.
  - `void_gate` runs the contrast, refs, manifest, design, docs or void gate.
  - `void_story_states` applies the same test as `check:manifest`.
- **HTTP:** stateless Streamable HTTP on `node:http` at `/mcp`: POST one JSON-RPC message, get `application/json` back (202 for notifications); GET and DELETE are 405 since the server never pushes and keeps no session. Bodies are capped at 4 MiB and an unsupported `MCP-Protocol-Version` is a 400. Only loopback addresses can be bound, and `Host`/`Origin` are validated against DNS rebinding.
- **Tests:** 30 tests through a minimal JSON-RPC test client (`test/client.ts`) over in-process `dispatch`, real stdio (the CLI) and real HTTP. They cover every tool, the budget, resources, prompts, contributor mode, protocol errors (invalid request, batches, unknown method/tool/resource/prompt, bad arguments as `isError`), version negotiation and HTTP safety (Host, Origin, path, method, body, protocol-version header).
- **Exit criteria:** the client tests and the budget are met. The eval margin (T0+MCP vs T0) waits for the micro-baseline, which needs your OK before any agent sessions run.

---

## 7. L3–L4: Verification and generative UI

### 7.1 Self-verification loop (the "Quality Inspector")

The `void-ds-build` skill mandates this loop. It's modelled on Storybook's self-healing loop and daisyUI's Quality Inspector:

```
draft code → void_validate → fix → void_preview (axe + screenshot, current brand AND one other brand/mode) → fix → done
```

Checking a second brand and mode catches hard-coded values that happen to look right in Signal light. That's the most common failure in token-based systems.

### 7.1.1 As built (A5)

**`void_preview`** lives in `@void-ds/mcp`, in `src/preview/` and `src/preview-tool.ts`. It uses no Puppeteer and no browser download.
- **Browser:**
  - A local Chrome, Chromium, Edge or Brave is found in the usual places, or via `$VOID_DS_CHROME`.
  - It's driven by a hand-rolled CDP client: `--remote-debugging-pipe` under Node (no WebSocket needed); under Bun, `--remote-debugging-port=0` plus the built-in WebSocket, with the port read from `DevToolsActivePort`.
  - Why Bun differs: Bun finalizes a dead child's extra pipe sockets late and closes their fd numbers again, which can cut off a newer Chrome that reused them. Forcing GC reproduced it; the WebSocket path avoids extra fds.
- **Rendering:**
  - Code compiles with `oxc-transform`. A bare JSX snippet is wrapped, and its Void imports are added.
  - The page runs on a prebuilt browser runtime: React, ReactDOM, `@void-ds/react` and `@void-ds/elements` in one bundle (`dist/preview/runtime.js`, about 520 KB). Shim modules and an import map make `react` and `@void-ds/react` imports resolve. HTML renders against the same runtime and `void.css`.
- **Sandbox:** the page is served from a loopback-only `node:http` server. The CDP `Fetch` domain fails every request to another origin, and the tool reports what it blocked.
- **Analysis per theme**, by default the requested brand × mode plus one other brand in the other mode (§7.1):
  - **Tokens:** every visible element's computed colour, background and border are matched against the sys colour roles resolved in that theme, per `ThemeScope`. Colours on author-styled elements (no `void-` class, or an inline style) that match no role are reported as **untokened**.
  - **axe** (WCAG A/AA, `color-contrast` on, with real layout).
  - **Errors:** runtime exceptions and `console.error` output.
  - **Validate:** the `void_validate` findings.
  - **Screenshot:** a PNG of the first theme, cropped to the content.
- **Output:** Markdown findings plus the PNG as image content, and `structuredContent` for programs.
- **MCP Apps:** the tool's `_meta.ui.resourceUri` points to `ui://void-ds/preview` (`text/html;profile=mcp-app`). That's a dependency-free view speaking the `ui/initialize` → `ui/notifications/tool-result` dialect (spec 2026-01-26). It shows the screenshot and findings and follows the host's light/dark theme.
- **Engine export:** `@void-ds/mcp/preview` (`renderPage`, `pageFor`, `THEMES`, `SYS_COLOR_ROLES`); the eval harness uses it.

**Skill loop:**
- The `void-ds-build` skill now mandates draft → `void_validate` → fix → `void_preview` → fix → preview again → done.
- The T0 steering block and the `build-screen` prompt say the same.

**Storybook MCP:**
- `@storybook/addon-mcp` 10.6.9 and `features.componentsManifest` are on in `apps/storybook`.
- `storybook dev` serves `/mcp` with `docs-list`, `docs-show`, `docs-show-story`, `stories-preview`, `stories-changed`, `stories-find-by-component` and `get-storybook-story-instructions` (all verified).
- `test-run` needs `@storybook/addon-vitest`, which isn't installed.
- The contribute skill says how to connect it. No `.mcp.json` is committed.

**Eval:**
- **Theme robustness, render half:** each scored workspace is built and rendered in all six brand × mode themes in Chrome. The harness reports untokened colours and axe with contrast.
- **Strict clean:** a new metric, first-pass clean plus clean in every theme. First-pass clean is unchanged, so it stays comparable to an A1 baseline.
- **`--no-browser`** skips the render.
- **References:** all 40 are strict clean.

**Found by the new checks** (fixed):
- **No page background, anywhere in the guidance.** `base.css` sets text colour on themed roots, but no guidance said to paint the page. Text placed directly on the page failed contrast in every dark mode (12 of 40 references).
  - Resolved in `base.css` (after A5): the outermost themed element and every `data-void-mode` scope get `surface-0` and the theme's text colour, with zero specificity in `void.base`, so app CSS still wins. Brand-only nested scopes stay transparent; the toast viewport opts out.
  - Mode-only scopes now recompute text colour too (before, they inherited the parent mode's colour, because `light-dark()` resolves per element).
  - The guidance, preview page and eval fixtures no longer paint the page themselves, so previews and scores show what `base.css` does.
- **`NavLinkCount` on the active link** used `text-subtle` on `fill-hover`: 4.49:1 in Neon light, 4.47:1 in Neon dark.
  - It now uses `text-muted`, which passes at 6.37:1 or better in every theme.
  - The contrast gate gained the pair "Nav count / active item" (24 pairs).

**Not done:**
- **Cursor eval adapter.** The CLI isn't installed here, and its docs URL currently redirects to another vendor's CLI, so the flags couldn't be verified.
- **Axe inside opened overlays.**
- **The exit metric** ("first-pass clean improves vs A4") needs live eval runs.

### 7.2 Generative UI on `@bundt/prev` (`@void-ds/prev`, phase A6)

**Why prev instead of A2UI or json-render first (AQ-4).** `@bundt/prev` (yours, in `bundt/packages/prev`, v0.1.2) is already an agent-native composition runtime:
- Zod-typed **fragments** with declared data sources, interactions and layout hints;
- an intent resolver and a layout solver;
- streamed SSR **frames**, plus WebSocket mutations and bindings;
- sessions with history;
- 7 MCP tools (`compose_frame`, `mutate_frame`, `list_fragments`, `list_data_sources`, `get_frame_state`, `query_data`, `navigate_history`).

That is the catalog-constrained pattern A2UI and json-render describe, but with data binding and live mutation, which they lack. What prev doesn't have is a design system: frames and placeholders render with inline styles and hard-coded colours. So the two fit together. **prev is the runtime-agent surface; Void is its visual language. `@void-ds/mcp` is the coding-agent surface.**

**Granularity.** prev fragments are data-bound widgets, which map to Void **patterns** (§3.3), not individual components. Fragment `render` functions compose `@void-ds/react` components. The MCP and lint rules keep applying to the fragment source.

**`@void-ds/prev` delivers:**

| Piece | Description |
|---|---|
| Fragment pack | About 10 generic, schema-driven fragments built from patterns: `data-table` (toolbar, pagination), `stat-group`, `detail-card`, `record-form` (a Zod object → `Field`/`Input`/`Select`/`Switch`, with `FIELD_WIRING` built in), `list`, `activity-feed`, `alert-banner`, `empty-state`, `tabs-panel`, `article` (Editorial `Prose`). Props are closed enums from the manifest (P5): no style or className passthrough. |
| Layout map | prev's layouts (`single`, `split-*`, `grid`, `primary-detail`, `dashboard`) rendered with Void `Grid`/`Stack`/`Container` and sys space tokens, replacing inline grid CSS. |
| Frame theme | `brand` and `mode` on the frame, applied with `ThemeScope` so portals match (`PORTAL_SCOPE`); defaulted from the session and changeable by mutation. |
| Shell | A Void-styled frame shell, placeholder, error and loading states (`Spinner`, `Alert`, `EmptyState` pattern) and chat panel, all from tokens. |
| Agent guidance | Fragment `description` and `tags` generated from pattern `intent` (§3.3), so prev's intent resolver and `list_fragments` return Void-quality descriptions. |
| Verification | `void_preview` accepts a prev composition request, renders the frame headlessly in a given brand and mode, and returns axe results and a screenshot. In hosts with MCP Apps, the live frame shows as a `ui://` resource. |

**Boundaries:**
- `@void-ds/prev` depends on the **published** `@bundt/prev` (a peer dependency, `^0.1`). Void DS stays additive and doesn't edit bundt.
- Anything prev itself needs is filed as an **upstream proposal** for you to decide on in bundt. Likely candidates:
  1. a `theme`/`renderShell` hook so frame chrome and placeholders aren't hard-coded;
  2. a layout-renderer hook (pluggable instead of generated grid CSS);
  3. per-fragment `examples` for the intent resolver;
  4. a frame-level `attributes` field (for `data-void-brand` / `data-void-mode`).

  Until those land, `@void-ds/prev` wraps fragments and overrides the CSS from outside.
- A2UI and json-render adapters are **deferred**. If needed later, both can be generated from the same catalog (`catalog.json` from metas v2), with prev as the reference runtime.

#### 7.2.1 As built (A6)

Built against the published `@bundt/prev@0.3.0` (not `^0.1`: 0.2 added the `./server` building blocks this relies on). Package: `packages/prev`.

- **No runtime import of prev.** Both prev entry points import `bun:sqlite`, so they fail under Node. `defineFragment` is an identity function, so `voidFragment()` builds prev-shaped definitions structurally and `@bundt/prev` is an optional, types-only peer. The pack therefore loads under Node (the MCP server) and in the browser (the preview runtime).
- **Fragment pack (10):** `void-data-table`, `void-stat-group`, `void-detail-card`, `void-record-form`, `void-list`, `void-activity-feed`, `void-alert-banner`, `void-empty-state`, `void-tabs-panel`, `void-article`.
  - `voidFragment()` parses props with the fragment's Zod schema (every field defaulted: prev passes `{}` for intent compositions and never validates props) and each data key with its own schema. Missing data → `FragmentEmpty` naming the key; bad data or props → `FragmentError` naming the field.
  - Interactions are prev click attributes (`data-prev-interaction` / `data-prev-payload`): prev frames aren't hydrated.
  - Descriptions = the fragment's summary + its pattern's `intent` (snapshotted from `packages/knowledge/patterns` at build).
  - Fragment source passes `void-ds check` (added to `bun run check:void`): Void components only, plus inline flex for the text column of list rows (as the pattern demos do).
- **Layout map:** `VoidFrame` keeps prev's DOM contract (`#prev-workspace`, `data-prev-fragment`) and places cells with `--void-frame-area` / `--void-frame-cols` read by `frame.css` (sys space tokens, content-height rows, one column under a 48rem container). `previewFrame()` mirrors prev's layout solver for previews; real frames use prev's positions.
- **Frame theme:** `voidFragments({ brand, mode, css })` wraps each fragment in a `ThemeScope` and hoists Void CSS (React 19 `<style precedence>`), which works inside prev's stock `createPrevServer`. `renderVoidFrame()` (in `@void-ds/prev/server`) renders a whole Void frame document with the theme on `<html>` for servers assembled from `@bundt/prev/server`.
- **Shell:** `FragmentSkeleton`, `FragmentEmpty`, `FragmentError`, `FrameLoading`. The chat panel is deferred (prev 0.2 removed `ChatConfig` from its exports).
- **Catalog:** `dist/fragments.json` (JSON Schemas via `z.toJSONSchema`, plus an example per fragment), served in `void://catalog` → `fragments`.
- **`void_preview`:** takes `prev` (a composition with literal data) instead of `code`; the preview runtime bundles the pack as `@void-ds/prev`.
- **Exit criteria:**
  - Every fragment renders axe-clean with no untokened colours in all 6 brand × mode themes (MCP preview test, real Chrome). ✅
  - `compose_frame` from an intent, through prev's own MCP handler, picks Void fragments, binds data, and `renderVoidFrame` produces a frame with no inline colours. ✅
  - "prev's own tests still pass against the pack": interpreted as prev's real registry, composition engine, intent resolver, MCP handler and stock `renderFrame` all accepting and rendering the pack (integration tests). prev's internal unit suite wasn't run: it tests prev's own fixtures, not packs.
- **Upstream proposals** (`packages/prev/UPSTREAM.md`, for the bundt maintainer): the four above, plus lazy `bun:sqlite` imports, Zod 4 internals in the intent resolver (verified: sources whose params are all optional never bind), form values in interaction payloads, and re-exposing the chat config.

---

## 8. L5: Learning and governance

### 8.1 Eval harness (`evals/`, phase A1, before the MCP server; P6)

- **Tasks:** about 40 prompts, tagged by tier and pattern ("Settings page with a destructive 'Delete workspace'", "Login screen in Editorial dark", "Add a filter popover to this table"). Each task has a fixture app (React and elements variants) and a reference solution.
- **Conditions:** the Atlassian matrix extended:
  - none
  - T0 only
  - T0 + skills
  - T0 + MCP
  - T0 + MCP + hook
  - `DESIGN.md` only
- **Agents:** Claude Code and Codex from A1; Cursor from A5 (AQ-2).
- **Metrics per run:**

| Metric | How |
|---|---|
| Violations / KLOC | `void-ds check --format json` on the diff |
| Re-implementation rate | `IMPORT_NOT_REIMPLEMENT` hits; raw elements where a Void component exists |
| a11y | axe violations from a headless render |
| Theme robustness | Render diff across all brand × mode combinations; flags raw values that only look right in one |
| Composition fidelity | Components and props used vs the reference's set (Jaccard), plus valid props per the manifest |
| Cost | Tokens, turns, wall time (as Atlassian measured) |
| First-pass clean | % of runs that are clean before any reviewer feedback |

- **Cadence:** nightly, and on release candidates. A release can't regress first-pass clean or violation rate by more than a set threshold (proposed: 5 points). The baseline is v0, measured before A2 starts.

### 8.1.1 As built (A1)

- **Location:** `evals/` (private workspace `@void-ds/evals`), run with `bun run eval`. `evals/README.md` defines every metric.
- **Tasks:** 40. That's 32 React and 8 HTML (elements + CSS classes), covering all 12 patterns and four kinds (page, component, edit, theme).
  - 10 are the smoke set (AQ-5); 6 are held out (§11) and kept out of the smoke set.
  - Each task has a `reference/` solution, plus `start/` files for edit tasks.
  - Prompts never mention Void DS; a test enforces that.
- **Conditions:** none, `t0`, `t0-skills`, `t0-mcp`, `t0-mcp-hook`, `design-md`.
  - T0+ conditions run the real `void-ds init` and then remove the tiers the condition leaves out.
  - MCP runs from the local build until the package is published.
  - `t0-mcp-hook` is Claude Code only, because `init` ships no Codex hook.
- **Workspaces:** fresh git repos in the OS temp dir, outside the monorepo, so the repo's `AGENTS.md` can't leak in. Scoring is the diff against the `eval-base` tag.
- **Adapters:**
  - Claude Code: `claude -p --output-format json`, isolated with `--setting-sources project,local` and `--strict-mcp-config`.
  - Codex: `codex exec --json --ignore-user-config --ephemeral`, with MCP passed by `-c`.
- **Scoring:** deterministic, offline, rescorable.
  - Lint (`checkProject`), re-implementation and static theme hits.
  - axe (WCAG A/AA) on a happy-dom render in a subprocess.
  - `Bun.build` + `tsc`; Jaccard against the reference (layout primitives excluded) and manifest enum validity.
  - Cost from each CLI's output.
- **Safety:** `run` is a dry run unless `--live` is passed.
- **Verification without agents:** `bun run eval selftest` and the package tests check that:
  - all 40 references are first-pass clean with Jaccard 1;
  - untouched fixtures aren't clean;
  - seeded bad React and HTML solutions are caught;
  - each condition writes exactly its tiers;
  - the commands are isolated.
- **Deferred:**
  - the render half of theme robustness (done in A5, §7.1.1);
  - axe inside opened overlays;
  - Cursor (deferred in A5, §7.1.1);
  - the committed v0 baseline, which waits on the owner's OK for live runs.

### 8.2 Production signals (opt-in, local-first)

The MCP server appends to `.void-ds/agent-log.jsonl` in the consumer repo. Nothing leaves the machine unless the user exports it. It records:
- `void_search` queries with no good hit → a **knowledge gap** backlog;
- `void_validate` rule-hit counts → **steering promotion**, so the most-violated rules move up into T0;
- components fetched but then not imported → a candidate **confusing API**.

`void-ds report` summarises the log for the design-system team.

### 8.3 Agents in the loop

| Agent | Trigger | Does | Human gate |
|---|---|---|---|
| `void-reviewer` (exists, upgraded) | PR in a consumer repo or this repo | `check`, then judgement rules → review comments with rule IDs | Human merges |
| `void-migrator` | New Void release | Codemods + `migrate` steps → PR, with an uncertainty section | Human merges |
| `void-drift-scout` | Scheduled, on opted-in repos | Finds violations and stale versions → one summary issue | Human triages |
| `void-implementor` (exists, upgraded) | Labelled ticket in this repo | Component, tokens, story, docs page, pattern; runs every gate | Human merges; new components need an RFC |
| `void-curator` | Weekly | Turns the gap backlog and eval failures into draft knowledge PRs (patterns, `avoidWhen`, content examples) | Human edits and merges |

Hard rules carry over from `SPEC.md`:
- agents never publish;
- agents never change `--void-ref-*`;
- agents never bypass the contrast gate;
- agents never merge.

### 8.4 As built (A7)

All tooling, no live runs: the exit criterion ("gap → curator PR → merged → eval improvement") needs a baseline and a post-change eval run, which spend tokens and wait on the owner's OK.

- **Agent log** (`@void-ds/mcp`, `src/agent-log.ts`): opt-in with `--log [path]` (default `.void-ds/agent-log.jsonl`), `$VOID_DS_AGENT_LOG`, or `void-ds init --log` (adds `--log` to every MCP config it writes, git-ignores `.void-ds/`, and keeps it on later runs). One line per tool call, recorded by an observer on the JSON-RPC server (`McpServer.onToolCall`):
  - `void_search`: query, top hit, and `gap` = `miss` (no hits) or `weak` (top score < 3, or the top hit matches under half the query's terms: "rich text editor" → `Text` is weak). Search hits now carry `coverage`.
  - `void_component` / `void_pattern`: the name and whether it exists. `void_choose_token`: intent and the role chosen.
  - `void_validate`: rule-hit counts and the `@void-ds/react` names imported. `void_preview`: clean, axe ids, untokened count, imports or prev fragments.
  - Never the code. Replaces A4's search-miss log (`missLog` / `$VOID_DS_MCP_LOG` still work).
- **`void-ds report [logs…]`**: knowledge gaps grouped by stemmed words, ranked by sessions; rules by sessions hit, with **promotion candidates** (hit in ≥3 sessions and not in T0 steering) and **quiet** steering rules (none hit across ≥10 validated sessions); **confusing APIs** (fetched in ≥2 sessions that imported Void code, dropped in ≥50%); unknown names; preview outcomes. Markdown or JSON.
- **Migrations:** `packages/knowledge/src/migrations.ts` (`MIGRATIONS`, empty until the first breaking release; `renamed` keys are `Export` or `Component.prop`), validated by `check:manifest` against the current exports and props, shipped in `knowledge.json` and the MCP snapshot.
  - `void_migrate` now orders versions numerically (it compared strings: `"0.10.0" < "0.9.0"`).
  - **`void-ds migrate [paths] [--apply]`**: steps plus an oxc-based codemod over code that imports `@void-ds/react`. It handles unaliased imports and their references, aliases, `import * as`, props keyed by the old or new component name, and leaves same-named app components alone. Spreads and computed access go under "Not done automatically". Dry run by default.
- **`void-ds drift [dir]`**: versions vs the newest this CLI knows (or `--latest`), mixed versions, breaking releases to cross, `init --check` drift, and `void-ds check` findings by rule. Markdown or JSON; exit 1 when drifted.
- **`bun run eval curate <labels> [--agent-report r.json]`**: a ranked curator brief from eval failures (rules, missing components, re-implementation, axe, invalid props, failing patterns) and the agent report (gaps, confusing APIs, promotions, unknown names), each with the file to edit. Held-out runs are dropped first and never printed.
- **`bun run eval gate <baseline> <candidate>`**: compares every agent × condition both sets ran. A rate may not drop more than 5 points; a count may not rise more than 20% plus 0.5. Render metrics are skipped when either side ran without Chrome. Nothing in common fails. In `release.yml` it runs with `--allow-missing` until `evals/results/baseline` exists.
- **Agents** (`.claude/agents/`): `void-migrator` (migrate → PR with an uncertainty section), `void-drift-scout` (read-only, one issue per repo), `void-curator` (brief → draft knowledge branch; never touches `evals/tasks`); `void-reviewer` and `void-implementor` upgraded (check:void, release dry-run, contributor-mode MCP and `void_preview`). Triggers (release, schedule, weekly) are left to the owner: no workflow starts an agent.
- **Docs:** "Keeping agents on track" (`/get-started/learning-loop/`), the MCP page's agent-log section, the migrate skill.

---

## 9. Phases and gates

| Phase | Deliverable | Exit criteria |
|---|---|---|
| **A0 Knowledge v2** ✅ | `@void-ds/knowledge`; metas v2 fields filled for all 39 components; rules v2 (15 migrated + 8 new); 12 patterns; content guide; 6 ADRs; generators moved | `check:manifest` v2 green; every rule has a `check` or `judgement`; every pattern has a docs demo |
| **A1 Eval baseline** | `evals/` harness, 40 tasks, fixtures, scoring; baseline report for v0 (conditions: none, T0, DESIGN.md, current skills) | Reproducible run (`bun run eval --condition …`); baseline committed |
| **A2 Enforcement** | `eslint-plugin-void`, `void-ds check` (pretty, json, sarif), hook, `<VoidAudit>` | Each eslint rule has bad/good fixture tests; zero false positives on `apps/docs` + stories |
| **A3 Delivery** | `void-ds init`; T0 snippet (budget-checked); 6 skills; Google-conformant DESIGN.md (+ per brand); `llms.txt`, `llms-full.txt`, `.md` pages; Claude Code plugin | `init` idempotent on 3 fixture apps; budgets enforced in CI; the official design.md lint passes |
| **A4 MCP** | `@void-ds/mcp` (stdio; localhost HTTP), all tools in §6.1, resources, prompts; contributor mode | MCP client tests per tool (wire-level JSON-RPC); responses within budget; eval shows T0+MCP beats T0 by ≥ the agreed margin |
| **A5 Verification** | `void_preview` (headless render + axe + screenshot + MCP Apps resource), skill loop, Storybook MCP enabled | Eval first-pass clean improves vs A4; theme-robustness metric tracked |
| **A6 Generative UI** | `@void-ds/prev`: fragment pack, layout map, frame theme, shell; prev compositions in `void_preview`; upstream proposals filed for bundt | Every fragment renders axe-clean in all 6 brand × mode themes; a `compose_frame` from an intent produces a Void-styled frame with no inline colours; prev's own tests still pass against the pack |
| **A7 Learning loop** | Agent log + `report`; drift scout, migrator, curator agents; release eval gate | One full cycle: gap → curator PR → merged → eval improvement |

**Gate A** (yours): approve this spec and answer §10, before A0 starts.
**Gate B** (yours): review the A1 baseline before we optimise, since it decides where the effort goes.

---

## 10. Decisions (answered 2026-11-30)

| # | Question | Decision |
|---|---|---|
| AQ-1 | Remote MCP hosting? | **Local only for now**, shipped as its own package: `@void-ds/mcp` (stdio; localhost-only HTTP). Hosting stays your call. |
| AQ-2 | Which agents are first-class? | **Claude Code and Codex, then Cursor** (§4.2.1). |
| AQ-3 | Publish `@void-ds/lint`, `@void-ds/agent` (and `@void-ds/mcp`)? | **Approved.** They stay `"private": true` until the Gate 2 publish, like the rest. |
| AQ-4 | Generative UI | **Build on `@bundt/prev`** (§7.2), with Void as prev's visual language. A2UI and json-render adapters are deferred. |
| AQ-5 | Eval budget | **Approved:** a 10-task nightly smoke set; the full set on release candidates. |
| AQ-6 | Telemetry | **Approved:** local-only JSONL, opt-in, exported by command. |
| AQ-7 | Consumer fixtures | **Synthetic fixture apps.** deckvault and arcturus stay read-only. |
| AQ-8 | `DESIGN.md` positioning | **Generated and Google-spec-conformant, positioned as the T3 portable artifact**, not primary agent context. |

---

## 11. Risks

- **Spec churn.** MCP Apps, DESIGN.md (`alpha`) and `@bundt/prev` (0.1.x, API may change before 1.0) are all young. Each lives behind an adapter, and `@void-ds/prev` pins a peer range and runs prev's own tests in CI.
- **Context bloat.** Budgets are CI-enforced per tier, and responses paginate.
- **False positives** erode trust in lint. Every rule ships with fixtures, and the docs site plus stories act as a zero-false-positive corpus.
- **Over-trust in agents.** The human gates in §8.3 and the `SPEC.md` hard rules stay. Agents never publish, merge or touch ref tokens.
- **Eval overfitting.** The task set rotates, and a held-out set is never shown to curator agents.
- **Security.** The MCP server is read-only, doesn't access the network in stdio mode, and `preview` renders in a sandbox. Plugins and hooks run code on the developer's machine, so ship them signed and from this repo only.

---

## 12. Sources

- [Atlassian: DESIGN.md is here, what we learned testing portable design context](https://www.atlassian.com/blog/ai-at-work/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice) · [Teaching AI to speak our design language](https://www.atlassian.com/blog/ai-at-work/teaching-ai-to-speak-our-design-language) · [ADS: develop with AI](https://atlassian.design/get-started/develop/with-ai)
- [Google Labs: DESIGN.md spec](https://raw.githubusercontent.com/google-labs-code/design.md/main/docs/spec.md) · [Stitch DESIGN.md announcement](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)
- [Storybook MCP overview](https://storybook.js.org/docs/ai/mcp/overview) · [Storybook component manifests](https://storybook.js.org/docs/ai/manifests)
- [shadcn MCP](https://ui.shadcn.com/docs/mcp) · [shadcn registry MCP](https://ui.shadcn.com/docs/registry/mcp)
- [daisyUI Blueprint MCP](https://daisyui.com/blueprint/) · [How Blueprint works](https://daisyui.com/blueprint/workflow/) · [daisyUI llms.txt setup](https://daisyui.com/docs/editor/claude/)
- [Figma: Design systems and AI, why MCP servers are the unlock](https://www.figma.com/blog/design-systems-ai-mcp/) · [Figma MCP server guide](https://github.com/figma/mcp-server-guide)
- [1Password: agent-driven design system](https://1password.com/blog/agent-driven-design-system)
- [Into Design Systems: towards an agentic design system](https://www.intodesignsystems.com/towards-an-agentic-design-system)
- [A2UI introduction](https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/) · [A2UI v0.9](https://developers.googleblog.com/a2ui-v0-9-generative-ui/) · [google/A2UI](https://github.com/google/A2UI)
- [MCP Apps SEP-1865](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp) · [MCP Apps stable announcement](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/)
- [Vercel json-render](https://github.com/vercel-labs/json-render)
- `@bundt/prev` README and source: `~/dev/github-mega-blastoise/bundt/packages/prev` (v0.1.2)
- [Codex: customization](https://developers.openai.com/codex/concepts/customization) · [Codex: advanced config (MCP, hooks)](https://developers.openai.com/codex/config-advanced) · [Codex: config reference](https://developers.openai.com/codex/config-reference)
- [Agent Skills standard](https://agentskills.io/) · [Anthropic: donating Agent Skills to the AAIF](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation)
- [Claude Code plugins reference](https://code.claude.com/docs/en/plugins-reference)
- [llms.txt spec notes](https://specification.website/spec/agent-readiness/llms-txt/) · [llms-full.txt](https://specification.website/spec/agent-readiness/llms-full-txt/)
- [Deslint: design quality gate for AI-generated code](https://dev.to/jaydrao215/i-built-a-design-quality-gate-for-ai-generated-code-heres-why-visual-regression-isnt-enough-5epf) · [DesignRepair (arXiv)](https://arxiv.org/html/2411.01606v2)
