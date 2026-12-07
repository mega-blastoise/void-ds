// Publish dry-run (SPEC §10.2 / Gate 2). Public packages stay "private": true
// until the requester runs Gate 2, so `bun publish --dry-run` refuses them by
// design. Instead this packs each public package exactly as `bun publish`
// would (`bun pm pack`, which rewrites workspace:* ranges) and validates the
// tarball: no workspace: ranges, every exported/declared file present, the
// README.agent.md slice included, publint and attw clean.
import { $ } from 'bun';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const PUBLIC = ['tokens', 'css', 'react', 'elements', 'lint', 'mcp', 'agent', 'prev'];
const ATTW_SKIP: Record<string, string[]> = {
  tokens: ['./css', './css/all', './css/brands/signal', './iife', './json', './manifest', './theme-script'],
  css: ['.', './reset.css', './base.css', './components/button.css', './src/index.css'],
  react: ['./manifest', './manifest.schema.json', './agent/SKILL.md'],
  elements: ['./manifest'],
  lint: ['./stylelint'],
  prev: ['./frame.css', './fragments.json'],
};
let failed = 0;
for (const name of PUBLIC) {
  const dir = join(root, 'packages', name);
  const out = await mkdtemp(join(tmpdir(), `void-pack-${name}-`));
  await $`bun pm pack --destination ${out} --quiet`.cwd(dir).quiet();
  const tgz = join(out, (await Array.fromAsync(new Bun.Glob('*.tgz').scan(out)))[0]!);
  await $`tar xzf ${tgz}`.cwd(out).quiet();
  const pkg = JSON.parse(await Bun.file(join(out, 'package/package.json')).text());
  const problems: string[] = [];
  for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies'])
    for (const [dep, range] of Object.entries<string>(pkg[field] ?? {})) if (range.startsWith('workspace:')) problems.push(`${field}.${dep} = ${range}`);
  if (!(await Bun.file(join(out, 'package/README.agent.md')).exists())) problems.push('README.agent.md missing');
  const targets = new Set<string>();
  const walk = (v: unknown) => (typeof v === 'string' ? targets.add(v) : v && typeof v === 'object' && Object.values(v).forEach(walk));
  walk(pkg.exports);
  Object.values(pkg.bin ?? {}).forEach(walk);
  for (const t of targets) {
    if (t.includes('*')) continue;
    if (!(await Bun.file(join(out, 'package', t)).exists())) problems.push(`export target missing from tarball: ${t}`);
  }
  const publint = await $`bunx publint@0.3.25 ${join(out, 'package')}`.nothrow().quiet();
  if (publint.exitCode !== 0 || /Errors?:/.test(publint.stdout.toString())) problems.push(`publint:\n${publint.stdout}`);
  const attw = await $`bunx @arethetypeswrong/cli@0.18.5 ${tgz} --profile esm-only --exclude-entrypoints ${ATTW_SKIP[name] ?? []} --format ascii`.nothrow().quiet();
  if (attw.exitCode !== 0) problems.push(`attw:\n${attw.stdout.toString().slice(-1200)}`);
  console.log(`${problems.length ? '✗' : '✓'} @void-ds/${name}@${pkg.version} ${(Bun.file(tgz).size / 1024).toFixed(1)} KB packed`);
  for (const p of problems) console.error(`    ${p}`);
  failed += problems.length;
  await rm(out, { recursive: true, force: true });
}
if (failed) process.exit(1);
console.log('✓ publish dry-run: every public package packs cleanly (still "private": true — Gate 2 flips it)');
