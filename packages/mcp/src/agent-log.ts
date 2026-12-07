// The agent log (SPEC-AGENTIC §8.2): opt-in, local-first production signals.
// One JSON line per tool call, appended to a file in the consumer repo
// (default .void-ds/agent-log.jsonl). It never records code or file contents:
// search queries, component and rule names, counts and outcomes only. Nothing
// leaves the machine; `void-ds report` summarises it.
import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { search, type Hit } from './search';

export const AGENT_LOG_DEFAULT = '.void-ds/agent-log.jsonl';
/** A search counts as a knowledge gap below this top score or term coverage. */
export const WEAK_SCORE = 3;
export const WEAK_COVERAGE = 0.5;

export interface AgentLogEvent {
  v: 1;
  t: string;
  /** One id per server process: a proxy for one agent session. */
  session: string;
  tool: string;
  ok: boolean;
  ms: number;
  [field: string]: unknown;
}

export type ToolFields = (args: Record<string, unknown>, result: { isError?: boolean; structuredContent?: unknown; content?: { type: string; text?: string }[] }) => Record<string, unknown>;

export function gapOf(hits: Hit[]): 'miss' | 'weak' | null {
  if (!hits.length) return 'miss';
  return hits[0]!.score < WEAK_SCORE || hits[0]!.coverage < WEAK_COVERAGE ? 'weak' : null;
}

/** `@void-ds/react` names imported by a piece of code (names only, never the code). */
export function voidImports(code: string): string[] {
  const names = new Set<string>();
  for (const m of code.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"]@void-ds\/react['"]/g)) {
    for (const part of m[1]!.split(',')) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]!.trim();
      if (/^[A-Z]\w*$/.test(name)) names.add(name);
    }
  }
  return [...names].sort();
}

const text = (r: Parameters<ToolFields>[1]) => r.content?.find((c) => c.type === 'text')?.text ?? '';

/** What each tool contributes to the log, beyond its name and outcome. */
export const FIELDS: Record<string, ToolFields> = {
  void_search: (a) => {
    const hits = search(String(a['query'] ?? ''), a['kind'] as never, 3);
    return { query: a['query'], kind: a['kind'] ?? null, hits: hits.length, top: hits[0] ? { id: hits[0].id, kind: hits[0].kind, score: hits[0].score, coverage: Math.round(hits[0].coverage * 100) / 100 } : null, gap: gapOf(hits) };
  },
  void_component: (a, r) => ({ name: a['name'], found: !r.isError }),
  void_pattern: (a, r) => ({ id: a['id'], found: !r.isError }),
  void_choose_token: (a, r) => ({ intent: a['intent'], role: /\*\*`(--void-sys-color-[\w-]+)`\*\*/.exec(text(r))?.[1] ?? null }),
  void_rules: (a) => ({ ids: a['ids'] ?? null, scope: a['scope'] ?? null }),
  void_validate: (a, r) => {
    let byRule: Record<string, number> = {};
    try {
      const v = JSON.parse(text(r)) as { violations?: { ruleId: string }[] };
      for (const x of v.violations ?? []) byRule[x.ruleId] = (byRule[x.ruleId] ?? 0) + 1;
    } catch { byRule = {}; }
    return { lang: a['lang'], byRule, imports: voidImports(String(a['code'] ?? '')) };
  },
  void_preview: (a, r) => {
    const s = r.structuredContent as { clean?: boolean; themes?: { axe: { id: string }[]; untokened: unknown[] }[]; errors?: unknown[] } | undefined;
    return {
      kind: a['prev'] ? 'prev' : 'code',
      imports: a['code'] ? voidImports(String(a['code'])) : [],
      fragments: (a['prev'] as { fragments?: { fragmentId: string }[] } | undefined)?.fragments?.map((f) => f.fragmentId) ?? [],
      clean: s?.clean ?? null,
      axe: [...new Set((s?.themes ?? []).flatMap((t) => t.axe.map((x) => x.id)))],
      untokened: (s?.themes ?? []).reduce((n, t) => n + t.untokened.length, 0),
      errors: s?.errors?.length ?? 0,
    };
  },
};

export class AgentLog {
  readonly session = Math.random().toString(36).slice(2, 10);
  #ready = false;
  constructor(readonly path: string) {}

  record(tool: string, ok: boolean, ms: number, fields: Record<string, unknown> = {}): void {
    const event: AgentLogEvent = { v: 1, t: new Date().toISOString(), session: this.session, tool, ok, ms: Math.round(ms), ...fields };
    try {
      if (!this.#ready) { mkdirSync(dirname(this.path), { recursive: true }); this.#ready = true; }
      appendFileSync(this.path, JSON.stringify(event) + '\n');
    } catch { /* logging never fails a call */ }
  }
}
