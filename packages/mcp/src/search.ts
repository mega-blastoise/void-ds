// void_search: a small weighted keyword index over components (intent first),
// patterns, tokens, rules and docs pages. Deterministic and offline; each hit
// says which field matched so the agent knows why it came back.
import { DATA } from './data';

export type Kind = 'component' | 'pattern' | 'token' | 'rule' | 'doc';
export interface Hit { kind: Kind; id: string; title: string; why: string; score: number; /** Share of the query's terms this hit matched (0–1). */ coverage: number }
interface Field { name: string; text: string; weight: number }
interface Entry { kind: Kind; id: string; title: string; fields: Field[] }

const STOP = new Set('a an and are as at be by for from how i in into is it me my of on or the this to use using with want need show make what which when'.split(' '));
const stem = (w: string) => w.replace(/(?:ies)$/, 'y').replace(/(?:ing|ed|es|s)$/, '') || w;
export const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);

const entries: Entry[] = [
  ...DATA.components.map((c) => ({
    kind: 'component' as const, id: c.name, title: `${c.name}: ${c.description}`,
    fields: [
      { name: 'name', text: c.name.replace(/([a-z])([A-Z])/g, '$1 $2'), weight: 6 },
      { name: 'purpose', text: c.intent?.purpose ?? '', weight: 3 },
      { name: 'use when', text: (c.intent?.useWhen ?? []).join('. '), weight: 3 },
      { name: 'description', text: c.description, weight: 2 },
      { name: 'do', text: (c.do ?? []).join('. '), weight: 1 },
    ],
  })),
  ...DATA.patterns.map((p) => ({
    kind: 'pattern' as const, id: p.id, title: `${p.title}: ${p.intent}`,
    fields: [
      { name: 'title', text: p.title, weight: 6 },
      { name: 'intent', text: p.intent, weight: 3 },
      { name: 'components', text: p.components.join(' '), weight: 1 },
      { name: 'guidance', text: p.body, weight: 0.5 },
    ],
  })),
  ...DATA.tokens.filter((t) => t.tier === 'sys').map((t) => ({
    kind: 'token' as const, id: t.name, title: `${t.name}${t.description ? `: ${t.description}` : ''}`,
    fields: [
      { name: 'name', text: t.name.replace(/^--void-sys-/, '').replace(/-/g, ' '), weight: 4 },
      { name: 'description', text: t.description, weight: 2 },
    ],
  })),
  ...DATA.rules.map((r) => ({
    kind: 'rule' as const, id: r.id, title: `${r.id} (${r.level}): ${r.text.replace(/`/g, '')}`,
    fields: [
      { name: 'id', text: r.id.replace(/_/g, ' '), weight: 4 },
      { name: 'text', text: r.text, weight: 2 },
      { name: 'rationale', text: r.rationale, weight: 1 },
    ],
  })),
  ...DATA.docs.map((d) => ({
    kind: 'doc' as const, id: d.path, title: `${d.title}: ${d.description}`,
    fields: [
      { name: 'title', text: d.title, weight: 4 },
      { name: 'description', text: d.description, weight: 2 },
      { name: 'page', text: d.body, weight: 0.25 },
    ],
  })),
];
const indexed = entries.map((e) => ({ ...e, bags: e.fields.map((f) => ({ ...f, words: words(f.text) })) }));

export function search(query: string, kind?: Kind, limit = 8): Hit[] {
  const q = [...new Set(words(query))];
  if (!q.length) return [];
  const hits: Hit[] = [];
  for (const e of indexed) {
    if (kind && e.kind !== kind) continue;
    let score = 0, best = { name: '', gain: 0 }, matched = 0;
    for (const w of q) {
      let found = false;
      for (const f of e.bags) {
        const n = f.words.filter((x) => x === w || (w.length > 3 && x.startsWith(w))).length;
        if (!n) continue;
        found = true;
        const gain = f.weight * (1 + Math.log(n));
        score += gain;
        if (gain > best.gain) best = { name: f.name, gain };
      }
      if (found) matched++;
    }
    if (!matched) continue;
    score *= matched / q.length; // reward covering the whole query
    if (e.id.toLowerCase() === query.trim().toLowerCase()) score += 20;
    const title = e.fields[0]!.text.toLowerCase();
    if (title.length > 2 && ` ${query.toLowerCase()} `.includes(` ${title} `)) score += 10; // the query names it ("sign in form")
    hits.push({ kind: e.kind, id: e.id, title: e.title, why: `matched ${matched}/${q.length} terms, best in ${best.name}`, score: Math.round(score * 10) / 10, coverage: matched / q.length });
  }
  return hits.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, limit);
}
