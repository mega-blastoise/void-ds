// Frontmatter shared by knowledge files and the docs site: `key: value` lines,
// optional quotes, and flat `[a, b]` lists. Deliberately tiny (no YAML dependency).
export type FrontValue = string | string[];

export function parseFrontmatter(src: string): { meta: Record<string, FrontValue>; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(src);
  if (!m) return { meta: {}, body: src };
  const meta: Record<string, FrontValue> = {};
  for (const line of m[1]!.split(/\r?\n/)) {
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const raw = kv[2]!.trim();
    meta[kv[1]!] = raw.startsWith('[') && raw.endsWith(']')
      ? splitList(raw.slice(1, -1))
      : unquote(raw);
  }
  return { meta, body: src.slice(m[0].length) };
}

const unquote = (s: string) => s.replace(/^(["'])(.*)\1$/, '$2');

/** Split on top-level commas; items may contain quoted commas. */
function splitList(s: string): string[] {
  const out: string[] = [];
  let cur = '', quote = '';
  for (const ch of s) {
    if (quote) { if (ch === quote) quote = ''; cur += ch; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === ',') { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((x) => unquote(x.trim())).filter(Boolean);
}

export const str = (v: FrontValue | undefined, fallback = ''): string => (Array.isArray(v) ? v.join(', ') : v ?? fallback);
export const list = (v: FrontValue | undefined): string[] => (Array.isArray(v) ? v : v ? [v] : []);
