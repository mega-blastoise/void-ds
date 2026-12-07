// Composition fidelity (SPEC-AGENTIC §8.1): which Void components a solution
// uses, compared with the reference's set (Jaccard), and whether enum props
// hold values the manifest allows.
//
// React: JSX elements whose name was imported from @void-ds/react (aliases
// resolved). HTML: <void-*> elements plus `.void-{block}` classes (the CSS
// variant), and raw elements that have a Void equivalent (re-implementation).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { parseSync } from 'oxc-parser';

type Prop = { values?: string[] };
type Meta = { name: string; element?: string; props?: Record<string, Prop> };
const require = createRequire(import.meta.url);
const MANIFEST: Meta[] = (require('@void-ds/react/manifest') as { components: Meta[] }).components;
const BY_NAME = new Map(MANIFEST.map((m) => [m.name, m]));
const BY_ELEMENT = new Map(MANIFEST.filter((m) => m.element).map((m) => [m.element!, m]));

export interface Composition {
  /** Void component, element or block names used. */
  names: string[];
  /** Enum props with a literal value: how many were checked, and the invalid ones. */
  props: { checked: number; invalid: string[] };
  /** HTML only: raw elements used where Void has a component (<button> without a void- class, …). */
  rawHtml: string[];
}

type N = { type: string; [k: string]: any };
function walk(node: unknown, visit: (n: N) => void) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const c of node) walk(c, visit); return; }
  const n = node as N;
  if (typeof n.type === 'string') visit(n);
  for (const k in n) if (k !== 'parent') walk(n[k], visit);
}

function checkProp(component: string, prop: string, value: string, out: Composition['props']) {
  const values = BY_NAME.get(component)?.props?.[prop]?.values;
  if (!values) return;
  out.checked++;
  if (!values.includes(value)) out.invalid.push(`${component} ${prop}="${value}"`);
}

export function composeJsx(code: string, filename: string): Composition {
  const out: Composition = { names: [], props: { checked: 0, invalid: [] }, rawHtml: [] };
  const r = parseSync(filename, code, { lang: filename.endsWith('.tsx') ? 'tsx' : 'jsx' });
  if (r.errors.some((e) => e.severity === 'Error')) return out;
  const local = new Map<string, string>(); // local name → @void-ds/react export
  walk(r.program, (n) => {
    if (n.type !== 'ImportDeclaration' || n.source?.value !== '@void-ds/react') return;
    for (const s of n.specifiers ?? []) if (s.type === 'ImportSpecifier') local.set(s.local.name, s.imported.name ?? s.imported.value);
  });
  const names = new Set<string>();
  walk(r.program, (n) => {
    if (n.type !== 'JSXOpeningElement' || n.name?.type !== 'JSXIdentifier') return;
    const name = local.get(n.name.name);
    if (!name || name.endsWith('Icon')) return;
    names.add(name);
    for (const a of n.attributes ?? []) {
      if (a.type !== 'JSXAttribute' || a.name?.type !== 'JSXIdentifier') continue;
      const v = a.value;
      const lit = v?.type === 'Literal' ? v.value
        : v?.type === 'JSXExpressionContainer' && v.expression?.type === 'Literal' ? v.expression.value : undefined;
      if (typeof lit === 'string' || typeof lit === 'number') checkProp(name, a.name.name, String(lit), out.props);
    }
  });
  out.names = [...names].sort();
  return out;
}

/** Raw HTML elements with a Void equivalent; using the Void class on them counts as Void. */
const RAW_HTML: Record<string, string> = { button: 'Button', input: 'Input', select: 'Select', textarea: 'Input', table: 'Table', progress: 'Progress', dialog: 'Dialog', hr: 'Separator' };

export function composeHtml(code: string): Composition {
  const out: Composition = { names: [], props: { checked: 0, invalid: [] }, rawHtml: [] };
  const html = code.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
  const names = new Set<string>();
  for (const m of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
    const tag = m[1]!.toLowerCase(), attrs = m[2] ?? '';
    const classes = /\bclass\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1]?.split(/\s+/) ?? [];
    const blocks = classes.filter((c) => /^void-[a-z-]+$/.test(c));
    for (const b of blocks) names.add(`.${b}`);
    if (tag.startsWith('void-')) {
      names.add(tag);
      const meta = BY_ELEMENT.get(tag);
      if (meta) for (const a of attrs.matchAll(/([a-z-]+)\s*=\s*["']([^"']*)["']/gi)) checkProp(meta.name, a[1]!, a[2]!, out.props);
    } else if (RAW_HTML[tag] && !blocks.length && !(tag === 'input' && /type\s*=\s*["']?hidden/i.test(attrs))) {
      out.rawHtml.push(`<${tag}> (use ${RAW_HTML[tag]})`);
    }
  }
  out.names = [...names].sort();
  return out;
}

export function composeFiles(dir: string, files: string[]): Composition {
  const all: Composition = { names: [], props: { checked: 0, invalid: [] }, rawHtml: [] };
  const names = new Set<string>();
  for (const f of files) {
    const code = readFileSync(join(dir, f), 'utf8');
    const c = /\.(tsx|jsx)$/.test(f) ? composeJsx(code, f) : f.endsWith('.html') ? composeHtml(code) : undefined;
    if (!c) continue;
    for (const n of c.names) names.add(n);
    all.props.checked += c.props.checked;
    all.props.invalid.push(...c.props.invalid);
    all.rawHtml.push(...c.rawHtml);
  }
  all.names = [...names].sort();
  return all;
}

export function jaccard(a: string[], b: string[]): number {
  const A = new Set(a), B = new Set(b);
  const union = new Set([...A, ...B]).size;
  if (!union) return 1;
  return [...A].filter((x) => B.has(x)).length / union;
}
