// The Void DS MCP server (SPEC-AGENTIC §6). Read-only: no tool writes files;
// code comes back as text for the agent to apply. Every answer is capped at
// about 4k tokens with a cursor for the rest (P2).
import { AgentLog, FIELDS } from './agent-log';
import { migrationsBetween } from './semver';
import { McpServer, ResourceTemplate } from './rpc/mcp';
import { checkCss, checkSource } from '@void-ds/lint';
import * as z from 'zod';
import { chooseReport } from './choose';
import { contrast, resolve } from './color';
import { BRANDS, closest, component, DATA, DEFAULT_BRAND, MODES, pattern, rule, type Component, type Mode, type Rule } from './data';
import { paginate } from './page';
import { search, type Kind } from './search';
import { registerContributorTools } from './contributor';
import { registerPreview } from './preview-tool';

export interface VoidMcpOptions {
  /** Contributor mode (§6.3): absolute path of a void-ds monorepo checkout. Adds void_impact, void_gate, void_story_states. */
  repo?: string;
  /**
   * The agent log (§8.2, opt-in, local only): append one JSON line per tool call
   * to this file. Default: $VOID_DS_AGENT_LOG (or the older $VOID_DS_MCP_LOG).
   * Never records code; see agent-log.ts.
   */
  log?: string;
  /** @deprecated since A7: use `log` (it records misses and much more). */
  missLog?: string;
}

const VERSION = DATA.version;
const brandSchema = z.enum(BRANDS as [string, ...string[]]).optional().describe(`Brand (default ${DEFAULT_BRAND})`);
const modeSchema = z.enum(MODES).optional().describe('Mode (default: both)');
const cursorSchema = z.string().optional().describe('Continue a long answer: the cursor from the previous page');

type Content = { content: { type: 'text'; text: string }[]; isError?: boolean };
const reply = (text: string, cursor?: string): Content => ({ content: [{ type: 'text', text: paginate(text, cursor).text }] });
const fail = (text: string): Content => ({ content: [{ type: 'text', text }], isError: true });
const ro = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const level = (r: Rule) => r.level.replace('_', ' ');
const clean = (s: string) => s.replace(/`/g, '');

// ── renderers (Markdown: compact, readable and cheap in tokens) ──────────────
export function overviewText(): string {
  const top = DATA.rules.filter((r) => r.steering !== undefined).sort((a, b) => a.steering! - b.steering!);
  return [
    `# Void DS ${VERSION}`,
    DATA.overview,
    '## Setup',
    '```tsx',
    "import '@void-ds/css';                         // once, at the app entry",
    "import { Button, Field, Label, Input } from '@void-ds/react';",
    '// <html data-void-brand="signal" data-void-mode="dark"> picks brand × mode',
    '```',
    `Brands: ${DATA.brands.map((b) => `\`${b.id}\`${b.isDefault ? ' (default)' : ''}`).join(', ')}. Modes: \`light\`, \`dark\` (default follows the OS).`,
    '## Top rules',
    ...top.map((r) => `- **${level(r)}** ${r.text} (${r.id})`),
    '',
    'Next: `void_search` to find a component or pattern by what you need, `void_component` / `void_pattern` for the recipe, `void_validate` before you finish.',
  ].join('\n');
}

function propLine(name: string, p: Component['props'][string]): string {
  const vals = p.values?.length ? p.values.join(' | ') : p.type ?? '';
  const bits = [vals && `\`${vals}\``, p.default !== undefined && `default \`${String(p.default)}\``, p.attribute && `→ \`${p.attribute}\``, p.required && 'required'].filter(Boolean);
  return `- \`${name}\` ${bits.join(', ')}${p.description ? `: ${p.description}` : ''}`;
}

export const SECTIONS = ['overview', 'props', 'composition', 'states', 'a11y', 'guidance', 'vars', 'examples'] as const;
export function componentText(c: Component, sections: readonly string[] = SECTIONS): string {
  const out: string[] = [];
  const want = (s: string) => sections.includes(s);
  if (want('overview')) {
    out.push(`# ${c.name}`, c.description, '');
    if (c.deprecated) out.push(`**Deprecated:** ${c.deprecated}`, '');
    out.push(`- React: \`<${c.name}>\` from \`@void-ds/react\`${c.element ? ` · Element: \`<${c.element}>\`` : ''} · CSS: \`${c.css}\` · ${c.tier}, ${c.status}`);
    if (c.anatomy) out.push(`- Anatomy: ${Object.entries(c.anatomy).map(([k, v]) => `${k} \`${v}\``).join(', ')}`);
    if (c.intent) {
      out.push(`- Purpose: ${c.intent.purpose}`);
      if (c.intent.useWhen?.length) out.push(`- Use when: ${c.intent.useWhen.join('; ')}`);
      if (c.intent.avoidWhen?.length) out.push(`- Avoid when: ${c.intent.avoidWhen.map((a) => `${a.when} → use ${a.use}`).join('; ')}`);
    }
  }
  if (want('props') && Object.keys(c.props).length) out.push('', '## Props', ...Object.entries(c.props).map(([k, p]) => propLine(k, p)));
  if (want('composition') && c.composition) {
    const comp = c.composition;
    out.push('', '## Composition');
    for (const [slot, s] of Object.entries(comp.slots ?? {})) out.push(`- slot \`${slot}\`: ${s.accepts.join(' | ')}${s.required ? ' (required)' : ''}`);
    if (comp.parent?.length) out.push(`- parent: ${comp.parent.join(', ')}`);
    if (comp.children?.length) out.push(`- children: ${comp.children.join(', ')}`);
  }
  if (want('states')) out.push('', `## States`, c.states.join(', '));
  if (want('a11y') && c.a11y) {
    out.push('', '## Keyboard and ARIA');
    if (c.a11y.role) out.push(`- role: ${c.a11y.role}`);
    for (const [k, v] of Object.entries(c.a11y.keyboard ?? {})) out.push(`- ${k}: ${v}`);
    for (const n of c.a11y.notes ?? []) out.push(`- ${n}`);
  }
  if (want('guidance')) {
    const g = [...(c.do ?? []).map((d) => `- Do: ${d}`), ...(c.dont ?? []).map((d) => `- Don't: ${d}`), ...(c.antiPatterns ?? []).map((a) => `- Anti-pattern \`${a.id}\`: ${a.description}`), ...Object.entries(c.content ?? {}).map(([k, v]) => `- Copy (${k}): ${v}`)];
    if (g.length) out.push('', '## Guidance', ...g);
  }
  if (want('vars') && c.cssVars.length) out.push('', '## CSS variables (override per instance, unlayered CSS)', c.cssVars.map((v) => `\`${v}\``).join(' '), c.tokens.reads.length ? `\nReads sys tokens: ${c.tokens.reads.map((v) => `\`${v}\``).join(' ')}` : '');
  if (want('examples')) for (const [id, src] of Object.entries(c.exampleSources)) out.push('', `## Example \`${id}\``, '```tsx', src, '```');
  return out.join('\n').trim();
}

export function ruleText(r: Rule): string {
  return [
    `## ${r.id} · ${level(r)}`,
    r.text,
    `- Why: ${r.rationale}`,
    r.fix ? `- Fix: ${r.fix}` : '',
    `- Checked by: ${r.checks.map((c) => c.kind === 'judgement' ? 'review (judgement)' : `${c.kind} ${c.rule ?? c.command}`).join(', ')}`,
    ...r.examples.map((e) => `- Bad: \`${e.bad}\`\n  Good: \`${e.good}\``),
  ].filter(Boolean).join('\n');
}

function patternText(id: string, variant: 'react' | 'html' = 'react'): string | undefined {
  const p = pattern(id);
  if (!p) return undefined;
  const code = p.code[variant];
  return [
    `# Pattern: ${p.title}`, p.intent, '',
    `- Components: ${p.components.join(', ')}`,
    `- Rules: ${p.rules.join(', ')}`,
    p.gaps.length ? `- Known gaps (worked around here): ${p.gaps.join('; ')}` : '',
    `- Variants: ${p.variants.join(', ')}`,
    '', p.body.replace(/```demo\n[^`]*```\n?/g, '').trim(), '',
    code ? `## Recipe (${variant})\n\`\`\`${variant === 'html' ? 'html' : 'tsx'}\n${code}\n\`\`\`` : `No ${variant} recipe for this pattern; available: ${p.variants.join(', ')}.`,
  ].filter((l) => l !== undefined).join('\n');
}

export function tokensText(opts: { query?: string; role?: string; brand?: string; mode?: Mode }): string {
  const brand = opts.brand ?? DEFAULT_BRAND;
  const modes = opts.mode ? [opts.mode] : MODES;
  const q = (opts.role ?? opts.query ?? '').toLowerCase().trim();
  const words = q.split(/\s+/).filter(Boolean);
  const list = DATA.tokens.filter((t) => t.tier === 'sys' && (!words.length || words.every((w) => `${t.name} ${t.description}`.toLowerCase().includes(w.replace(/^--void-sys-(color-)?/, '')))));
  if (!list.length) return `No sys token matches "${q}". Try a role (accent, danger-fg, surface-raised, space, radius, font) or \`void_search\` with kind "token".`;
  const rows = list.map((t) => {
    const role = t.name.replace(/^--void-sys-color-/, '');
    const hex = t.type === 'color' ? modes.map((m) => `${m} ${DATA.colors[brand]?.[m]?.[role] ?? '?'}`).join(' · ') : (t.values?.[brand] ?? t.value ?? '');
    return `| \`${t.name}\` | ${hex} | ${t.description || '—'} |`;
  });
  return [`Sys tokens · ${brand}${opts.mode ? ` · ${opts.mode}` : ''} (use the variable in code; the hex is for reasoning only)`, '', '| Token | Value | Use |', '|---|---|---|', ...rows].join('\n');
}

// ── validate ────────────────────────────────────────────────────────────────
interface Violation { ruleId: string; severity: string; line: number; column: number; message: string; fix?: string }
async function validate(code: string, lang: string): Promise<Violation[]> {
  const toV = (d: Awaited<ReturnType<typeof checkSource>>[number], lineOffset = 0): Violation => ({
    ruleId: d.rule, severity: d.severity, line: d.line + lineOffset, column: d.column, message: d.message, ...(d.fix ? { fix: d.fix } : {}),
  });
  if (lang === 'html') {
    const out: Violation[] = [];
    const lineAt = (i: number) => code.slice(0, i).split('\n').length - 1;
    for (const m of code.matchAll(/<style[^>]*>([^]*?)<\/style>/gi)) out.push(...(await checkCss(m[1]!, 'input.css')).map((d) => toV(d, lineAt(m.index! + m[0].indexOf(m[1]!)))));
    for (const m of code.matchAll(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
      const css = m[2] ?? m[3] ?? '';
      out.push(...(await checkCss(`x{${css}}`, 'inline.css')).map((d) => ({ ...toV(d, lineAt(m.index!)), column: 1 })));
    }
    return out.sort((a, b) => a.line - b.line || a.column - b.column);
  }
  return (await checkSource(code, `input.${lang}`, { assumeVoid: true })).map((d) => toV(d));
}

// ── server ──────────────────────────────────────────────────────────────────
export function createVoidMcpServer(options: VoidMcpOptions = {}): McpServer {
  const logPath = options.log ?? options.missLog ?? process.env['VOID_DS_AGENT_LOG'] ?? process.env['VOID_DS_MCP_LOG'];
  const server = new McpServer(
    { name: 'void-ds', title: 'Void DS', version: VERSION },
    {
      instructions: 'Void DS design system knowledge. Call void_overview once, then void_search → void_component / void_pattern to build with real components and tokens, and void_validate before finishing. All answers are read-only.',
    },
  );
  if (logPath) {
    const log = new AgentLog(logPath);
    server.onToolCall = (name, args, result, ms) => log.record(name, !result.isError, ms, FIELDS[name]?.(args, result) ?? {});
  }

  server.registerTool('void_overview', {
    title: 'Void DS overview',
    description: 'Brands and modes, setup, packages and the top rules. Call once per task before building UI with Void DS.',
    annotations: ro,
  }, async () => reply(overviewText()));

  server.registerTool('void_search', {
    title: 'Search Void DS',
    description: 'Find components, patterns, tokens, rules or docs by what you need ("confirm before deleting", "error text", "settings page"). Ranked hits, each with why it matched.',
    inputSchema: z.object({
      query: z.string().min(1).describe('What you are trying to build or find, in plain words'),
      kind: z.enum(['component', 'pattern', 'token', 'rule', 'doc']).optional().describe('Restrict to one kind'),
      limit: z.number().int().min(1).max(25).optional().describe('Max hits (default 8)'),
    }),
    annotations: ro,
  }, async ({ query, kind, limit }) => {
    const hits = search(query, kind as Kind | undefined, limit ?? 8);
    if (!hits.length) {
      return reply(`No match for "${query}"${kind ? ` in ${kind}s` : ''}. Try simpler words, another kind, or void_overview. If Void DS has nothing for this, say so rather than inventing a component.`);
    }
    const next = (k: string) => k === 'component' ? 'void_component' : k === 'pattern' ? 'void_pattern' : k === 'rule' ? 'void_rules' : k === 'token' ? 'void_tokens' : 'void://docs';
    return reply(hits.map((h, i) => `${i + 1}. [${h.kind}] **${h.id}**: ${clean(h.title.slice(h.title.indexOf(':') + 1).trim())}\n   why: ${h.why} · next: ${next(h.kind)}`).join('\n'));
  });

  server.registerTool('void_component', {
    title: 'Component API and guidance',
    description: 'Everything needed to use one component: props (with data attributes), composition slots, states, keyboard and ARIA, do/don\'t, when to avoid it, CSS variables and real example source.',
    inputSchema: z.object({
      name: z.string().describe('Component name, e.g. "Button", "AlertDialog"'),
      sections: z.array(z.enum(SECTIONS)).optional().describe('Only these sections (default: all)'),
      cursor: cursorSchema,
    }),
    annotations: ro,
  }, async ({ name, sections, cursor }) => {
    const c = component(name);
    if (!c) return fail(`No component "${name}". Did you mean ${closest(name, DATA.components.map((x) => x.name)).join(', ')}? Use void_search to find one by purpose.`);
    return reply(componentText(c, sections ?? SECTIONS), cursor);
  });

  server.registerTool('void_pattern', {
    title: 'Pattern recipe',
    description: 'A screen-level recipe (sign in, settings page, destructive confirmation…): the components, the rules it satisfies and working code.',
    inputSchema: z.object({
      id: z.string().describe(`Pattern id: ${DATA.patterns.map((p) => p.id).join(', ')}`),
      variant: z.enum(['react', 'html']).optional().describe('Code variant (default react). html is static markup with the Void classes and attributes.'),
      cursor: cursorSchema,
    }),
    annotations: ro,
  }, async ({ id, variant, cursor }) => {
    const text = patternText(id, variant ?? 'react');
    return text ? reply(text, cursor) : fail(`No pattern "${id}". Patterns: ${DATA.patterns.map((p) => p.id).join(', ')}.`);
  });

  server.registerTool('void_tokens', {
    title: 'Look up tokens',
    description: 'Sys tokens (the semantic roles) by name or words: the CSS variable, the resolved value per brand and mode, and what the role is for.',
    inputSchema: z.object({
      query: z.string().optional().describe('Words to match in the token name or description ("danger", "space", "radius")'),
      role: z.string().optional().describe('A role or variable, e.g. "accent-fg" or "--void-sys-color-accent-fg"'),
      brand: brandSchema, mode: modeSchema, cursor: cursorSchema,
    }),
    annotations: ro,
  }, async ({ cursor, ...o }) => reply(tokensText(o as Parameters<typeof tokensText>[0]), cursor));

  server.registerTool('void_choose_token', {
    title: 'Choose a colour role',
    description: 'Describe what you are colouring ("error text on a card", "border of a warning banner", "label on the primary button") and get the role made for it, a contrast check against the implied background, and alternatives.',
    inputSchema: z.object({ intent: z.string().min(2), brand: brandSchema, mode: modeSchema }),
    annotations: ro,
  }, async ({ intent, brand, mode }) => {
    const b = brand ?? DEFAULT_BRAND;
    const lines = (mode ? [mode] : MODES).map((m) => {
      const r = chooseReport(intent, b, m);
      return { m, r, line: `- ${m}: ${r.hex ?? '?'}${r.check ? ` · ${r.check.ratio}:1 on \`${r.check.against}\` (min ${r.check.min}) ${r.check.pass ? 'pass' : '**FAIL**'}` : ''}` };
    });
    const r = lines[0]!.r;
    return reply([
      `**\`${r.var}\`** (${r.use}${r.tone ? `, tone ${r.tone}` : ''})`, r.why, '',
      `Brand ${b}:`, ...lines.map((l) => l.line), '',
      r.alternatives.length ? `Alternatives: ${r.alternatives.map((a) => `\`--void-sys-color-${a.role}\` (${a.why})`).join('; ')}` : '',
      r.tone && r.tone !== 'accent' ? `In components prefer \`tone="${r.tone}"\` (USE_TONE_NOT_COLOR); reach for the variable only in your own CSS.` : '',
    ].filter((l) => l !== '').join('\n'));
  });

  server.registerTool('void_rules', {
    title: 'Rules',
    description: 'Void DS rules v2 (MUST / SHOULD) with rationale, fix and examples. Rule IDs match void_validate and void-ds check output.',
    inputSchema: z.object({
      scope: z.enum(['app', 'component-css', 'tokens', 'brand', 'content', 'a11y']).optional(),
      ids: z.array(z.string()).optional().describe('Specific rule IDs, e.g. ["PRIMARY_ONCE"]'),
      cursor: cursorSchema,
    }),
    annotations: ro,
  }, async ({ scope, ids, cursor }) => {
    let list = DATA.rules;
    if (ids?.length) {
      const unknown = ids.filter((i) => !rule(i));
      if (unknown.length === ids.length) return fail(`Unknown rule ID(s): ${unknown.join(', ')}. IDs: ${DATA.rules.map((r) => r.id).join(', ')}`);
      list = ids.map((i) => rule(i)).filter((r): r is Rule => !!r);
    }
    if (scope) list = list.filter((r) => r.scope.includes(scope));
    return reply(list.map(ruleText).join('\n\n'), cursor);
  });

  server.registerTool('void_validate', {
    title: 'Validate code',
    description: 'Check TSX/JSX, CSS or HTML against the Void DS rules with the same engine as `void-ds check`. Returns JSON violations {ruleId, severity, line, column, message, fix}. Run it on what you wrote before finishing.',
    inputSchema: z.object({
      code: z.string().min(1).max(200_000),
      lang: z.enum(['tsx', 'jsx', 'ts', 'css', 'html']),
      framework: z.enum(['react', 'elements', 'html']).optional().describe('Informational; React rules apply to tsx/jsx, CSS rules to css and to <style>/style="" in html'),
    }),
    annotations: ro,
  }, async ({ code, lang }) => {
    const violations = await validate(code, lang);
    const errors = violations.filter((v) => v.severity === 'error').length;
    const shown = violations.slice(0, 40);
    return reply(JSON.stringify({ ok: errors === 0, errors, warnings: violations.length - errors, violations: shown, ...(shown.length < violations.length ? { truncated: violations.length - shown.length } : {}) }, null, 1));
  });

  server.registerTool('void_contrast', {
    title: 'Contrast check',
    description: 'WCAG contrast between two colours, each a sys role ("text-muted", "--void-sys-color-accent") or a colour (#hex, rgb()). Translucent roles are composited like the tokens contrast gate.',
    inputSchema: z.object({ fg: z.string(), bg: z.string(), brand: brandSchema, mode: modeSchema }),
    annotations: ro,
  }, async ({ fg, bg, brand, mode }) => {
    const b = brand ?? DEFAULT_BRAND;
    const out: string[] = [];
    for (const m of mode ? [mode] : MODES) {
      const f = resolve(fg, b, m), g = resolve(bg, b, m);
      if (!f || !g) return fail(`Can't resolve ${!f ? `"${fg}"` : `"${bg}"`}: use a sys colour role (${Object.keys(DATA.colors[b]![m]!).slice(0, 8).join(', ')}, …) or #hex / rgb().`);
      const r = contrast(f, g, b, m);
      const gate = DATA.pairs.find((p) => p.fg === f.role && p.bg === g.role);
      out.push(`- ${b} ${m}: **${r.ratio}:1** (${r.fgHex} on ${r.bgHex}) · AA text ${r.aa ? 'pass' : 'fail'} · AA large/non-text ${r.aaLarge ? 'pass' : 'fail'} · AAA ${r.aaa ? 'pass' : 'fail'}${gate ? ` · gate pair "${gate.label}" needs ${gate.min}:1` : ''}`);
    }
    return reply(out.join('\n'));
  });

  registerPreview(server, validate);

  server.registerTool('void_migrate', {
    title: 'Migration steps',
    description: 'Ordered steps, codemod commands and renamed APIs between two Void DS versions.',
    inputSchema: z.object({ from: z.string().describe('Installed version, e.g. "0.1.0"'), to: z.string().optional().describe(`Target version (default ${VERSION})`) }),
    annotations: ro,
  }, async ({ from, to }) => {
    const target = to ?? VERSION;
    let steps: typeof DATA.migrations;
    try { steps = migrationsBetween(DATA.migrations, from, target); } catch (e) { return fail(`void_migrate: ${(e as Error).message}. Pass versions like "0.1.0".`); }
    if (!steps.length) return reply(`No breaking changes between ${from} and ${target}: update the @void-ds/* packages together to the same version. (Void DS ${VERSION} has not shipped a breaking release yet.)`);
    return reply(steps.map((m) => [`## ${m.from} → ${m.to}`, ...(m.summary ? [m.summary] : []), ...m.steps.map((s, i) => `${i + 1}. ${s}`), ...m.codemods.map((c) => `- \`${c}\``), ...Object.entries(m.renamed).map(([a, b]) => `- \`${a}\` → \`${b}\``)].join('\n')).join('\n\n'));
  });

  // ── resources ─────────────────────────────────────────────────────────────
  const md = (uri: string, text: string) => ({ contents: [{ uri, mimeType: 'text/markdown', text }] });
  server.registerResource('overview', 'void://overview', { title: 'Void DS overview', mimeType: 'text/markdown' }, async (uri) => md(uri.href, overviewText()));
  server.registerResource('rules', 'void://rules', { title: 'Void DS rules', mimeType: 'text/markdown' }, async (uri) => md(uri.href, DATA.rules.map(ruleText).join('\n\n')));
  server.registerResource('design', 'void://design.md', { title: 'DESIGN.md', description: 'The full generated design spec', mimeType: 'text/markdown' }, async (uri) => md(uri.href, DATA.design));
  server.registerResource('catalog', 'void://catalog', { title: 'Component catalog', description: 'Every component, pattern and @void-ds/prev fragment with its purpose (fragments carry JSON Schemas for props, data and interactions)', mimeType: 'application/json' }, async (uri) => ({
    contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify({
      version: VERSION,
      components: DATA.components.map((c) => ({ name: c.name, tier: c.tier, element: c.element, purpose: c.intent?.purpose ?? c.description, props: Object.fromEntries(Object.entries(c.props).map(([k, p]) => [k, p.values ?? p.type ?? 'unknown'])) })),
      patterns: DATA.patterns.map((p) => ({ id: p.id, title: p.title, intent: p.intent, components: p.components })),
      fragments: DATA.fragments.map(({ example: _, ...f }) => f),
    }) }],
  }));
  server.registerResource('component', new ResourceTemplate('void://components/{name}', {
    list: () => DATA.components.map((c) => ({ uri: `void://components/${c.name}`, name: c.name, description: c.description, mimeType: 'text/markdown' })),
  }), { title: 'Component', mimeType: 'text/markdown' }, async (uri, { name }) => {
    const c = component(String(name));
    return md(uri.href, c ? componentText(c) : `No component "${name}".`);
  });
  server.registerResource('pattern', new ResourceTemplate('void://patterns/{id}', {
    list: () => DATA.patterns.map((p) => ({ uri: `void://patterns/${p.id}`, name: p.title, description: p.intent, mimeType: 'text/markdown' })),
  }), { title: 'Pattern', mimeType: 'text/markdown' }, async (uri, { id }) => md(uri.href, patternText(String(id)) ?? `No pattern "${id}".`));
  server.registerResource('tokens', new ResourceTemplate('void://tokens/{brand}/{mode}', {
    list: () => BRANDS.flatMap((b) => MODES.map((m) => ({ uri: `void://tokens/${b}/${m}`, name: `${b} ${m} tokens`, mimeType: 'text/markdown' }))),
  }), { title: 'Tokens for a brand × mode', mimeType: 'text/markdown' }, async (uri, { brand, mode }) => md(uri.href, tokensText({ brand: String(brand), mode: String(mode) as Mode })));
  server.registerResource('docs', new ResourceTemplate('void://docs/{+path}', {
    list: () => DATA.docs.map((d) => ({ uri: `void://docs/${d.path}`, name: d.title, description: d.description, mimeType: 'text/markdown' })),
  }), { title: 'Docs page', mimeType: 'text/markdown' }, async (uri, { path }) => {
    const p = String(path).replace(/^\/|\/?$/g, '');
    const d = DATA.docs.find((x) => x.path.replace(/\/$/, '') === p);
    return md(uri.href, d ? `# ${d.title}\n\n${d.description}\n\n${d.body}` : `No docs page "${p}".`);
  });

  // ── prompts ───────────────────────────────────────────────────────────────
  const user = (text: string) => ({ messages: [{ role: 'user' as const, content: { type: 'text' as const, text } }] });
  server.registerPrompt('build-screen', {
    title: 'Build a screen with Void DS',
    description: 'Description → pattern → components → validate → preview',
    argsSchema: z.object({ description: z.string().describe('What the screen is for and what it shows') }),
  }, async ({ description }) => user([
    `Build this screen with Void DS: ${description}`, '',
    '1. Call void_overview (once) and void_search with the screen\'s purpose; prefer a matching pattern (void_pattern) as the starting recipe.',
    '2. For every component you use, read void_component (props, composition, avoidWhen). Do not invent props or values.',
    '3. Colours and spacing come from roles and tokens only (void_choose_token, void_tokens); status uses `tone`.',
    '4. Run void_validate on every file you write and fix every error.',
    '5. Run void_preview on the screen (it checks your brand × mode plus a contrasting one): fix every axe violation, untokened colour and runtime error, then preview again until it is clean.',
    '6. Report any Void DS gap you had to work around.',
  ].join('\n')));
  server.registerPrompt('review-diff', {
    title: 'Review a diff against Void DS',
    description: 'Rules-based review of a change',
    argsSchema: z.object({ diff: z.string().optional().describe('The diff; omit to review the working tree') }),
  }, async ({ diff }) => user([
    'Review this change against Void DS.',
    '- Run void_validate on each changed TSX/CSS file and list violations by rule ID.',
    '- For judgement rules the linter can\'t check (LABEL_VERB_FIRST, ERROR_SAYS_FIX, DESTRUCTIVE_CONFIRM, PRIMARY_ONCE across views), read void_rules and check by hand.',
    '- Flag re-implemented components (IMPORT_NOT_REIMPLEMENT) and suggest the Void component with void_search.',
    '- Output: blocking issues first, then suggestions; cite rule IDs.',
    diff ? `\n\`\`\`diff\n${diff}\n\`\`\`` : '\n(Review the current `git diff`.)',
  ].join('\n')));
  server.registerPrompt('new-brand', {
    title: 'Create a brand',
    description: 'A new brand that only overrides sys tokens and passes the contrast gate',
    argsSchema: z.object({ name: z.string(), description: z.string().optional().describe('Look and feel, reference colours') }),
  }, async ({ name, description }) => user([
    `Create a Void DS brand "${name}".${description ? ` Direction: ${description}` : ''}`, '',
    '- Start from `bunx @void-ds/tokens brand init` and change only `--void-sys-*` tokens and the personality tokens (OVERRIDE_SYS_NOT_REF, brands never fork components).',
    '- Keep every contrast pair passing in light and dark (CONTRAST_GATE); check candidates with void_contrast before building.',
    '- Danger stays a red, status hues stay recognisable; never add a hue inside a component.',
    '- Apply it with `data-void-brand` (THEME_VIA_ATTRIBUTES).',
  ].join('\n')));

  if (options.repo) registerContributorTools(server, options.repo);
  return server;
}

