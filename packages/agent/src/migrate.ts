// void-ds migrate (SPEC-AGENTIC §2, §8.3 void-migrator): upgrade app code
// across breaking Void DS releases. The migration list comes from the MCP data
// snapshot (packages/knowledge/src/migrations.ts). The codemod applies the
// mechanical part (renamed exports and props in code that imports from
// @void-ds/react) and lists what it couldn't do, so a human or the
// void-migrator agent finishes the rest. Dry run unless --apply.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { collectFiles, JS_FILE } from '@void-ds/lint';
import { DATA, migrationsBetween } from '@void-ds/mcp';
import { parseSync } from 'oxc-parser';
import pc from 'picocolors';

type Node = { type: string; start: number; end: number; [k: string]: any };
export type Migration = (typeof DATA.migrations)[number];

export interface FileResult { file: string; code: string; changes: string[]; manual: string[] }

function walk(node: unknown, visit: (n: Node, parent: Node | null) => void, parent: Node | null = null): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const n of node) walk(n, visit, parent); return; }
  const n = node as Node;
  if (typeof n.type === 'string') visit(n, parent);
  for (const [k, v] of Object.entries(n)) if (k !== 'parent' && v && typeof v === 'object') walk(v, visit, typeof n.type === 'string' ? n : parent);
}

const lineOf = (code: string, at: number) => code.slice(0, at).split('\n').length;

/**
 * Apply `renamed` ("Old": "New" exports, "Comp.old": "new" props) to one file.
 * Only names imported from @void-ds/react are touched, so an app's own
 * `Button` is safe. Returns the new code, what changed and what needs a person.
 */
export function applyRenames(file: string, code: string, renamed: Record<string, string>): FileResult {
  const exportsMap = new Map<string, string>(), propMap = new Map<string, Map<string, string>>();
  for (const [from, to] of Object.entries(renamed)) {
    const [comp, prop] = from.split('.');
    if (prop) propMap.set(comp!, (propMap.get(comp!) ?? new Map()).set(prop, to));
    else exportsMap.set(from, to);
  }
  const result: FileResult = { file, code, changes: [], manual: [] };
  if (!/@void-ds\/react/.test(code)) return result;
  const parsed = parseSync(file, code);
  if (parsed.errors.length) { result.manual.push(`couldn't parse (${parsed.errors[0]!.message}); migrate by hand`); return result; }

  const edits: { start: number; end: number; text: string }[] = [];
  const locals = new Map<string, string>(); // local name → imported Void name
  const namespaces = new Set<string>();
  const renameLocal = new Map<string, string>(); // unaliased local → new name

  walk(parsed.program, (n) => {
    if (n.type !== 'ImportDeclaration' || n.source.value !== '@void-ds/react') return;
    for (const s of n.specifiers as Node[]) {
      if (s.type === 'ImportNamespaceSpecifier') { namespaces.add(s.local.name); continue; }
      if (s.type !== 'ImportSpecifier') continue;
      const imported = s.imported.name ?? s.imported.value, local = s.local.name;
      locals.set(local, imported);
      const to = exportsMap.get(imported);
      if (!to) continue;
      if (local === imported) {
        edits.push({ start: s.start, end: s.end, text: s.importKind === 'type' ? `type ${to}` : to });
        renameLocal.set(local, to);
        locals.set(to, to);
      } else {
        edits.push({ start: s.imported.start, end: s.imported.end, text: to });
        locals.set(local, to);
      }
      result.changes.push(`line ${lineOf(code, s.start)}: import ${imported} → ${to}`);
    }
  });
  if (!locals.size && !namespaces.size) return result;

  /** The Void component a JSX tag refers to, if any: <Button>, <V.Button>. */
  const tagComponent = (name: Node): string | undefined => {
    if (name.type === 'JSXIdentifier') return locals.get(name.name);
    if (name.type === 'JSXMemberExpression' && name.object.type === 'JSXIdentifier' && namespaces.has(name.object.name)) return name.property.name;
    return undefined;
  };

  walk(parsed.program, (n, parent) => {
    // References to a renamed, unaliased import: <Old>, </Old>, Old.Sub, typeof Old, …
    if ((n.type === 'Identifier' || n.type === 'JSXIdentifier') && renameLocal.has(n.name)) {
      const isKey = parent && ((parent.type === 'MemberExpression' || parent.type === 'JSXMemberExpression') && parent.property === n && !parent.computed);
      const isProp = parent && parent.type === 'Property' && parent.key === n && !parent.shorthand;
      const isImport = parent && (parent.type === 'ImportSpecifier' || parent.type === 'ImportDeclaration');
      const isAttr = parent && parent.type === 'JSXAttribute';
      if (!isKey && !isProp && !isImport && !isAttr) edits.push({ start: n.start, end: n.end, text: renameLocal.get(n.name)! });
    }
    // Namespace use: V.Old → V.New
    if ((n.type === 'MemberExpression' || n.type === 'JSXMemberExpression') && !n.computed && n.object?.name && namespaces.has(n.object.name)) {
      const to = exportsMap.get(n.property.name);
      if (to) { edits.push({ start: n.property.start, end: n.property.end, text: to }); result.changes.push(`line ${lineOf(code, n.start)}: ${n.object.name}.${n.property.name} → ${n.object.name}.${to}`); }
    }
    // Props: <Comp old={…}> → <Comp new={…}>
    if (n.type === 'JSXOpeningElement') {
      const comp = tagComponent(n.name);
      // Props are keyed by either name of a renamed component ("Button.x" or "Action.x").
      const canonical = comp ? exportsMap.get(comp) ?? comp : undefined;
      const oldName = canonical ? [...exportsMap].find(([, v]) => v === canonical)?.[0] : undefined;
      const props = canonical ? new Map([...(oldName ? propMap.get(oldName) ?? [] : []), ...(propMap.get(canonical) ?? [])]) : undefined;
      if (!props?.size) return;
      for (const a of n.attributes as Node[]) {
        if (a.type === 'JSXSpreadAttribute') { result.manual.push(`line ${lineOf(code, a.start)}: <${canonical} {...spread}>: check the spread object for ${[...props.keys()].join(', ')}`); continue; }
        const to = props.get(a.name?.name);
        if (to) { edits.push({ start: a.name.start, end: a.name.end, text: to }); result.changes.push(`line ${lineOf(code, a.start)}: ${canonical} ${a.name.name} → ${to}`); }
      }
    }
  });
  // Dynamic access the codemod can't see through.
  walk(parsed.program, (n) => {
    if (n.type === 'MemberExpression' && n.computed && n.object?.name && namespaces.has(n.object.name)) result.manual.push(`line ${lineOf(code, n.start)}: computed access ${n.object.name}[…]: check it by hand`);
  });

  const seen = new Set<string>();
  const unique = edits.filter((e) => { const k = `${e.start}:${e.end}`; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => b.start - a.start);
  let out = code;
  for (const e of unique) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  result.code = out;
  return result;
}

/** The installed @void-ds/react (or any @void-ds/*) version in an app, if it can be found. */
export function installedVersion(root: string): string | undefined {
  for (const pkg of ['react', 'elements', 'css', 'tokens']) {
    const p = join(root, 'node_modules/@void-ds', pkg, 'package.json');
    if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8')).version as string;
  }
  const manifest = join(root, 'package.json');
  if (!existsSync(manifest)) return undefined;
  const deps = { ...JSON.parse(readFileSync(manifest, 'utf8')).dependencies, ...JSON.parse(readFileSync(manifest, 'utf8')).devDependencies } as Record<string, string>;
  const range = Object.entries(deps).find(([n]) => n.startsWith('@void-ds/'))?.[1];
  return range && /\d+\.\d+\.\d+/.exec(range)?.[0];
}

export interface MigrateFlags { from?: string; to?: string; apply?: boolean; format?: string }

export async function migrate(paths: string[], flags: MigrateFlags, migrations: readonly Migration[] = DATA.migrations): Promise<number> {
  const cwd = process.cwd();
  const from = flags.from ?? installedVersion(cwd);
  const to = flags.to ?? DATA.version;
  if (!from) { console.error(pc.red('Could not find the installed Void DS version; pass --from <version>.')); return 1; }
  let steps: Migration[];
  try { steps = migrationsBetween(migrations, from, to); } catch (e) { console.error(pc.red(`void-ds migrate: ${(e as Error).message}`)); return 1; }
  const renamed = Object.assign({}, ...steps.map((m) => m.renamed)) as Record<string, string>;
  const roots = paths.length ? paths.map((p) => resolve(cwd, p)) : [existsSync(resolve(cwd, 'src')) ? resolve(cwd, 'src') : cwd];
  const files = Object.keys(renamed).length ? (await collectFiles(roots)).filter((f) => JS_FILE.test(f)) : [];
  const results = files.map((f) => applyRenames(f, readFileSync(f, 'utf8'), renamed)).filter((r) => r.changes.length || r.manual.length);
  if (flags.apply) for (const r of results) if (r.changes.length) writeFileSync(r.file, r.code);

  if (flags.format === 'json') {
    console.log(JSON.stringify({ from, to, applied: !!flags.apply, migrations: steps, files: results.map(({ code: _, file, ...r }) => ({ file: relative(cwd, file), ...r })) }, null, 2));
    return 0;
  }
  const out: string[] = [`# Void DS ${from} → ${to}`];
  if (!steps.length) {
    out.push('', `No breaking changes between ${from} and ${to}. Update every @void-ds/* package to ${to} together, then run \`void-ds check\` and \`void-ds init --check\`.`);
    console.log(out.join('\n'));
    return 0;
  }
  for (const m of steps) {
    out.push('', `## ${m.from} → ${m.to}`, ...(m.summary ? [m.summary] : []));
    if (m.steps.length) out.push('', ...m.steps.map((s, i) => `${i + 1}. ${s}`));
    if (m.codemods.length) out.push('', 'Run:', ...m.codemods.map((c) => `- \`${c}\``));
  }
  const changes = results.reduce((n, r) => n + r.changes.length, 0);
  out.push('', `## Code (${flags.apply ? 'applied' : 'dry run: pass --apply to write'})`, changes ? `${changes} change(s) in ${results.filter((r) => r.changes.length).length} file(s):` : 'Nothing to rename in this code.');
  for (const r of results) for (const c of r.changes) out.push(`- ${relative(cwd, r.file)} ${c}`);
  const manual = results.flatMap((r) => r.manual.map((m) => `- ${relative(cwd, r.file)} ${m}`));
  out.push('', '## Not done automatically', ...(manual.length ? manual : ['- Nothing the codemod could see. The numbered steps above still apply.']));
  out.push('', 'Then: update every @void-ds/* package together, build, and run `void-ds check` (renamed props show up as MANIFEST_PROPS, removed variables as KNOWN_TOKENS) and `void-ds init --check`.');
  console.log(out.join('\n'));
  return 0;
}
