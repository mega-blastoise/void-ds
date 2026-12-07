// void-ds report (SPEC-AGENTIC §8.2): summarise the agent log for the design
// system team. Three signals:
//   - knowledge gaps: void_search queries with no good hit, grouped by meaning;
//   - steering promotion: the rules agents break most, versus the T0 steering set;
//   - confusing APIs: components agents looked up and then didn't import.
// Plus tool usage and preview outcomes. Reads one or more JSONL logs; writes nothing.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AGENT_LOG_DEFAULT, DATA, words, type AgentLogEvent } from '@void-ds/mcp';
import pc from 'picocolors';

export interface Gap { key: string; queries: string[]; count: number; sessions: number; kind: 'miss' | 'weak'; top: string | null }
export interface RuleHits { id: string; hits: number; sessions: number; steering: number | null; level: string }
export interface Confusing { component: string; fetched: number; imported: number; rate: number }
export interface Report {
  events: number;
  sessions: number;
  from: string | null;
  to: string | null;
  tools: Record<string, { calls: number; errors: number }>;
  gaps: Gap[];
  rules: RuleHits[];
  /** Often-hit rules missing from the T0 steering block: candidates to move up. */
  promote: string[];
  /** Steering rules no validated session hit (only reported with enough sessions to mean something). */
  quiet: string[];
  confusing: Confusing[];
  /** Components or patterns asked for by name that don't exist. */
  unknown: { name: string; count: number }[];
  preview: { runs: number; clean: number; axe: Record<string, number>; untokenedRuns: number };
}

export function readLogs(paths: string[]): AgentLogEvent[] {
  const events: AgentLogEvent[] = [];
  for (const p of paths) {
    for (const line of readFileSync(p, 'utf8').split('\n')) {
      if (!line.trim()) continue;
      try {
        const e = JSON.parse(line) as AgentLogEvent;
        if (e && e.v === 1 && typeof e.tool === 'string') events.push(e);
      } catch { /* a torn last line from a crashed server: skip it */ }
    }
  }
  return events.sort((a, b) => a.t.localeCompare(b.t));
}

const inc = <K extends string>(m: Record<K, number>, k: K, n = 1) => { m[k] = (m[k] ?? 0) + n; };

export function analyze(all: AgentLogEvent[], opts: { since?: string; minSessions?: number } = {}): Report {
  const events = opts.since ? all.filter((e) => e.t >= opts.since!) : all;
  const sessions = new Set(events.map((e) => e.session));
  const tools: Report['tools'] = {};
  for (const e of events) {
    tools[e.tool] ??= { calls: 0, errors: 0 };
    tools[e.tool]!.calls++;
    if (!e.ok) tools[e.tool]!.errors++;
  }

  // Gaps: group queries by their stemmed words, so "date picker" and "date-pickers" are one gap.
  const gaps = new Map<string, Gap & { sessionSet: Set<string> }>();
  for (const e of events) {
    if (e.tool !== 'void_search' || !e['gap']) continue;
    const query = String(e['query'] ?? '').trim();
    const key = [...new Set(words(query))].sort().join(' ') || query.toLowerCase();
    const g = gaps.get(key) ?? { key, queries: [], count: 0, sessions: 0, kind: 'weak' as const, top: null, sessionSet: new Set<string>() };
    g.count++;
    g.sessionSet.add(e.session);
    if (!g.queries.includes(query) && g.queries.length < 5) g.queries.push(query);
    if (e['gap'] === 'miss') g.kind = 'miss';
    const top = e['top'] as { id?: string } | null;
    if (top?.id && !g.top) g.top = top.id;
    gaps.set(key, g);
  }

  // Rules: hits and the sessions that hit them, from void_validate.
  const ruleHits: Record<string, number> = {}, ruleSessions = new Map<string, Set<string>>();
  const validatedSessions = new Set<string>();
  for (const e of events) {
    if (e.tool !== 'void_validate') continue;
    validatedSessions.add(e.session);
    for (const [id, n] of Object.entries((e['byRule'] as Record<string, number>) ?? {})) {
      if (!(n > 0)) continue;
      inc(ruleHits, id, n);
      ruleSessions.set(id, (ruleSessions.get(id) ?? new Set()).add(e.session));
    }
  }
  const known = new Map(DATA.rules.map((r) => [r.id, r]));
  const rules: RuleHits[] = Object.keys(ruleHits).map((id) => ({
    id, hits: ruleHits[id]!, sessions: ruleSessions.get(id)!.size,
    steering: known.get(id)?.steering ?? null, level: known.get(id)?.level ?? '?',
  })).sort((a, b) => b.sessions - a.sessions || b.hits - a.hits || a.id.localeCompare(b.id));
  const minSessions = opts.minSessions ?? 3;
  const promote = rules.filter((r) => r.steering === null && known.has(r.id) && r.sessions >= Math.min(minSessions, validatedSessions.size)).slice(0, 5).map((r) => r.id);
  const quiet = validatedSessions.size >= 10 ? DATA.rules.filter((r) => r.steering !== undefined && !ruleHits[r.id]).map((r) => r.id) : [];

  // Confusing APIs: fetched in a session that imported Void components, but not imported there.
  const fetched = new Map<string, Set<string>>(), imported = new Map<string, Set<string>>();
  for (const e of events) {
    if (e.tool === 'void_component' && e['found']) fetched.set(e.session, (fetched.get(e.session) ?? new Set()).add(String(e['name'])));
    if ((e.tool === 'void_validate' || e.tool === 'void_preview') && Array.isArray(e['imports'])) {
      const set = imported.get(e.session) ?? new Set<string>();
      for (const n of e['imports'] as string[]) set.add(n);
      imported.set(e.session, set);
    }
  }
  const byComponent = new Map<string, { fetched: number; imported: number }>();
  for (const [session, names] of fetched) {
    const imp = imported.get(session);
    if (!imp?.size) continue; // no evidence either way
    for (const n of names) {
      const c = byComponent.get(n) ?? { fetched: 0, imported: 0 };
      c.fetched++;
      if (imp.has(n)) c.imported++;
      byComponent.set(n, c);
    }
  }
  const confusing = [...byComponent.entries()]
    .map(([component, c]) => ({ component, ...c, rate: (c.fetched - c.imported) / c.fetched }))
    .filter((c) => c.fetched >= 2 && c.rate >= 0.5)
    .sort((a, b) => b.rate - a.rate || b.fetched - a.fetched);

  const unknown: Record<string, number> = {};
  for (const e of events) {
    if ((e.tool === 'void_component' || e.tool === 'void_pattern') && e['found'] === false) inc(unknown, String(e['name'] ?? e['id']));
  }

  const preview: Report['preview'] = { runs: 0, clean: 0, axe: {}, untokenedRuns: 0 };
  for (const e of events) {
    if (e.tool !== 'void_preview' || !e.ok) continue;
    preview.runs++;
    if (e['clean']) preview.clean++;
    for (const id of (e['axe'] as string[]) ?? []) inc(preview.axe, id);
    if (Number(e['untokened']) > 0) preview.untokenedRuns++;
  }

  return {
    events: events.length, sessions: sessions.size, from: events[0]?.t ?? null, to: events.at(-1)?.t ?? null, tools,
    gaps: [...gaps.values()].map(({ sessionSet, ...g }) => ({ ...g, sessions: sessionSet.size })).sort((a, b) => b.sessions - a.sessions || b.count - a.count || a.key.localeCompare(b.key)),
    rules, promote, quiet, confusing,
    unknown: Object.entries(unknown).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    preview,
  };
}

const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : '–');

export function renderMarkdown(r: Report): string {
  const out = [`# Void DS agent report`, '', `${r.events} tool calls in ${r.sessions} session(s)${r.from ? `, ${r.from.slice(0, 10)} to ${r.to!.slice(0, 10)}` : ''}.`];
  out.push('', '## Knowledge gaps', r.gaps.length ? 'Searches with no good hit, by how many sessions asked. Each is a candidate pattern, component note, `avoidWhen` or search synonym.' : 'None: every search found a good hit.');
  for (const g of r.gaps.slice(0, 15)) out.push(`- **${g.queries[0]}**${g.queries.length > 1 ? ` (also: ${g.queries.slice(1).map((q) => `"${q}"`).join(', ')})` : ''}: ${g.sessions} session(s), ${g.count} search(es), ${g.kind === 'miss' ? 'no hits' : `weak hit${g.top ? ` (${g.top})` : ''}`}`);
  out.push('', '## Rules agents break', r.rules.length ? '' : 'No void_validate findings.');
  if (r.rules.length) {
    out.push('| Rule | Sessions | Hits | In steering |', '|---|---|---|---|');
    for (const x of r.rules.slice(0, 12)) out.push(`| \`${x.id}\` | ${x.sessions} | ${x.hits} | ${x.steering === null ? 'no' : `#${x.steering}`} |`);
  }
  if (r.promote.length) out.push('', `**Promote into T0 steering:** ${r.promote.map((id) => `\`${id}\``).join(', ')} (often broken, not in the steering block).`);
  if (r.quiet.length) out.push('', `Steering rules nobody broke: ${r.quiet.map((id) => `\`${id}\``).join(', ')}. Keep them if they're why; otherwise they're room for the rules above.`);
  out.push('', '## Possibly confusing APIs', r.confusing.length ? 'Looked up with void_component, then not imported in the same session.' : 'None found (needs sessions that both look up components and validate code).');
  for (const c of r.confusing.slice(0, 10)) out.push(`- \`${c.component}\`: fetched in ${c.fetched} session(s), imported in ${c.imported} (${pct(c.fetched - c.imported, c.fetched)} dropped)`);
  if (r.unknown.length) out.push('', `Asked for by name but not in Void DS: ${r.unknown.slice(0, 10).map((u) => `\`${u.name}\` ×${u.count}`).join(', ')}.`);
  out.push('', '## Previews', r.preview.runs ? `${r.preview.runs} run(s), ${pct(r.preview.clean, r.preview.runs)} clean on the first try or later; ${r.preview.untokenedRuns} with untokened colours.` : 'No void_preview calls.');
  const axe = Object.entries(r.preview.axe).sort((a, b) => b[1] - a[1]);
  if (axe.length) out.push(`Most common axe findings: ${axe.slice(0, 6).map(([id, n]) => `\`${id}\` ×${n}`).join(', ')}.`);
  out.push('', '## Tools', Object.entries(r.tools).sort((a, b) => b[1].calls - a[1].calls).map(([t, x]) => `\`${t}\` ${x.calls}${x.errors ? ` (${x.errors} errors)` : ''}`).join(' · '));
  return out.join('\n') + '\n';
}

export interface ReportFlags { format?: string; since?: string; minSessions?: string | number }

export async function report(paths: string[], flags: ReportFlags = {}): Promise<number> {
  const files = (paths.length ? paths : [AGENT_LOG_DEFAULT]).map((p) => resolve(p));
  const missing = files.filter((f) => !existsSync(f));
  if (missing.length) {
    console.error(pc.red(`No agent log at ${missing.join(', ')}.`));
    console.error(`Turn it on in your MCP config: ${pc.cyan('void-ds mcp --log')} (writes ${AGENT_LOG_DEFAULT}), then work with your agent as usual.`);
    return 1;
  }
  const r = analyze(readLogs(files), { ...(flags.since ? { since: flags.since } : {}), ...(flags.minSessions ? { minSessions: Number(flags.minSessions) } : {}) });
  if (flags.format === 'json') console.log(JSON.stringify(r, null, 2));
  else console.log(renderMarkdown(r));
  return 0;
}
