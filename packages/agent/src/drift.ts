// void-ds drift (SPEC-AGENTIC §8.3 void-drift-scout): one summary of how far an
// app has drifted from Void DS, ready to paste into an issue. Four checks:
//   versions    installed @void-ds/* vs the newest this CLI knows (or --latest),
//               and packages that don't move together;
//   migrations  breaking releases between installed and latest;
//   setup       steering block / MCP config / skills out of date (init --check);
//   violations  void-ds check over the app, by rule.
// Read-only and offline. Exit code 1 when anything drifted, so it can gate a schedule.
import { existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { checkProject, collectFiles, type Diagnostic } from '@void-ds/lint';
import { compareVersions, DATA, migrationsBetween } from '@void-ds/mcp';
import pc from 'picocolors';
import { plan } from './init';

export interface DriftReport {
  root: string;
  latest: string;
  packages: { name: string; declared: string | null; installed: string | null }[];
  outdated: string[];
  /** @void-ds/* packages installed at different versions. */
  mixed: boolean;
  migrations: { from: string; to: string; summary?: string }[];
  setup: { path: string; why: string }[];
  violations: { errors: number; warnings: number; files: number; byRule: { id: string; count: number }[]; top: { file: string; count: number }[] };
  drifted: boolean;
}

export async function drift(root: string, opts: { latest?: string } = {}): Promise<DriftReport> {
  const latest = opts.latest ?? DATA.version;
  const manifest = existsSync(join(root, 'package.json')) ? JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) : {};
  const declared: Record<string, string> = { ...manifest.dependencies, ...manifest.devDependencies };
  const names = Object.keys(declared).filter((n) => n.startsWith('@void-ds/')).sort();
  const packages = names.map((name) => {
    const p = join(root, 'node_modules', name, 'package.json');
    return { name, declared: declared[name] ?? null, installed: existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')).version as string) : null };
  });
  const versionOf = (p: (typeof packages)[number]) => p.installed ?? /\d+\.\d+\.\d+(?:-[\w.]+)?/.exec(p.declared ?? '')?.[0] ?? null;
  const outdated = packages.filter((p) => { const v = versionOf(p); try { return v !== null && compareVersions(v, latest) < 0; } catch { return false; } }).map((p) => p.name);
  const versions = new Set(packages.map(versionOf).filter(Boolean));
  const oldest = [...versions].sort((a, b) => compareVersions(a!, b!))[0];
  let migrations: DriftReport['migrations'] = [];
  if (oldest) try { migrations = migrationsBetween(DATA.migrations, oldest, latest).map(({ from, to, summary }) => ({ from, to, ...(summary ? { summary } : {}) })); } catch { /* non-semver ranges */ }

  const setup = plan({ cwd: root, check: true }).changes.map((c) => ({ path: c.path, why: c.why }));

  const src = existsSync(join(root, 'src')) ? join(root, 'src') : root;
  const files = await collectFiles([src]);
  const { diagnostics } = files.length ? await checkProject(files, { targets: files, settings: { assumeVoid: false, sources: [] } }) : { diagnostics: [] as Diagnostic[] };
  const byRule: Record<string, number> = {}, byFile: Record<string, number> = {};
  for (const d of diagnostics) { byRule[d.rule] = (byRule[d.rule] ?? 0) + 1; byFile[d.file] = (byFile[d.file] ?? 0) + 1; }
  const errors = diagnostics.filter((d) => d.severity === 'error').length;
  const violations = {
    errors, warnings: diagnostics.length - errors, files: Object.keys(byFile).length,
    byRule: Object.entries(byRule).map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count),
    top: Object.entries(byFile).map(([file, count]) => ({ file: relative(root, file), count })).sort((a, b) => b.count - a.count).slice(0, 5),
  };
  return {
    root, latest, packages, outdated, mixed: versions.size > 1, migrations, setup, violations,
    drifted: outdated.length > 0 || versions.size > 1 || setup.length > 0 || errors > 0,
  };
}

export function renderDrift(r: DriftReport): string {
  const out = [`# Void DS drift: ${r.drifted ? 'action needed' : 'up to date'}`, ''];
  out.push('## Versions', r.packages.length ? '' : 'No @void-ds/* packages in package.json.');
  if (r.packages.length) {
    out.push('| Package | Declared | Installed |', '|---|---|---|');
    for (const p of r.packages) out.push(`| \`${p.name}\` | ${p.declared ?? '–'} | ${p.installed ?? 'not installed'}${r.outdated.includes(p.name) ? ` (latest ${r.latest})` : ''} |`);
    if (r.mixed) out.push('', '**Mixed versions.** Every @void-ds/* package moves together; install the same version of all of them.');
    if (r.outdated.length) out.push('', `${r.outdated.length} package(s) behind ${r.latest}.`);
  }
  out.push('', '## Breaking releases to cross', r.migrations.length ? r.migrations.map((m) => `- ${m.from} → ${m.to}${m.summary ? `: ${m.summary}` : ''}`).join('\n') + '\n\nRun `void-ds migrate` for the steps and the codemod.' : 'None.');
  out.push('', '## Agent setup', r.setup.length ? r.setup.map((s) => `- \`${s.path}\`: ${s.why}`).join('\n') + '\n\nRun `void-ds init` to refresh.' : 'Up to date.');
  out.push('', '## Rule violations', r.violations.errors + r.violations.warnings ? `${r.violations.errors} error(s), ${r.violations.warnings} warning(s) in ${r.violations.files} file(s).` : 'None.');
  if (r.violations.byRule.length) out.push('', r.violations.byRule.slice(0, 10).map((x) => `- \`${x.id}\` ×${x.count}`).join('\n'));
  if (r.violations.top.length) out.push('', `Most findings: ${r.violations.top.map((t) => `\`${t.file}\` (${t.count})`).join(', ')}. Details: \`void-ds check\`.`);
  return out.join('\n') + '\n';
}

export async function driftCommand(dir: string | undefined, flags: { format?: string; latest?: string }): Promise<number> {
  const root = resolve(dir ?? process.cwd());
  if (!existsSync(join(root, 'package.json'))) { console.error(pc.red(`${root} has no package.json`)); return 1; }
  const r = await drift(root, flags.latest ? { latest: flags.latest } : {});
  console.log(flags.format === 'json' ? JSON.stringify(r, null, 2) : renderDrift(r));
  return r.drifted ? 1 : 0;
}
