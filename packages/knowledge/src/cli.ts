// @void-ds/knowledge CLI (internal).
//
//   bun src/cli.ts check            validate knowledge v2 against the built manifest, exports and docs demos
//   bun src/cli.ts build            check, then write dist/knowledge.json + dist/schemas/*
//   bun src/cli.ts design [--check] render DESIGN.md + README.agent.md slices (moved from scripts/docs-design.ts)
//
// Needs `bun run build` first (reads packages/react/dist and imports @void-ds/react).
import { MIGRATIONS, validateMigrations } from './migrations';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { loadContent, loadDecisions, loadPatterns } from './load';
import { RULES } from './rules';
import { docsDemos, repo } from './inputs';
import { validateKnowledge, type ManifestComponent } from './validate';

const pkg = new URL('..', import.meta.url).pathname;

/** sys tokens each component's stylesheet reads (impact analysis, SPEC-AGENTIC §3.1 tokens.reads). */
async function tokenReads(css: string): Promise<string[]> {
  const file = join(repo, 'packages/css/src/components', css.split('/').at(-1)!);
  const f = Bun.file(file);
  if (!(await f.exists())) return [];
  return [...new Set((await f.text()).match(/--void-sys-[a-z0-9-]+/g) ?? [])].sort();
}

async function gather() {
  const manifest = JSON.parse(await Bun.file(join(repo, 'packages/react/dist/void.manifest.json')).text());
  const react = await import('@void-ds/react');
  return {
    manifest,
    inputs: {
      rules: RULES, patterns: loadPatterns(), decisions: loadDecisions(), content: loadContent(),
      components: manifest.components as ManifestComponent[],
      exports: new Set(Object.keys(react)), demos: await docsDemos(),
    },
  };
}

async function check(): Promise<Awaited<ReturnType<typeof gather>>> {
  const g = await gather();
  const props = new Map(g.inputs.components.map((c) => [c.name, new Set(Object.keys((c as { props?: Record<string, unknown> }).props ?? {}))]));
  const errors = [...validateKnowledge(g.inputs), ...validateMigrations(MIGRATIONS, g.inputs.exports, props)];
  if (errors.length) {
    console.error(`✗ knowledge (${errors.length})\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }
  const { inputs: k } = g;
  console.log(`✓ knowledge: ${k.components.length} components, ${k.rules.length} rules, ${k.patterns.length} patterns, ${k.decisions.length} decisions, ${k.content.length} content guides`);
  return g;
}

async function build() {
  const { manifest, inputs: k } = await check();
  const strip = <T extends { body: string; file: string }>({ body, file, ...rest }: T) => ({ ...rest, source: file.slice(repo.length + 1), body });
  const components = await Promise.all((manifest.components as any[]).map(async (c) => ({
    name: c.name, tier: c.tier, status: c.status, description: c.description,
    intent: c.intent, composition: c.composition, content: c.content, examples: c.examples,
    antiPatterns: c.antiPatterns, deprecated: c.deprecated, tokens: { reads: await tokenReads(c.css) },
  })));
  const out = {
    $schema: './schemas/knowledge.schema.json',
    version: manifest.version,
    generatedFrom: ['packages/knowledge', 'packages/react/src/components/*/*.meta.ts'],
    rules: k.rules, patterns: k.patterns.map(strip), decisions: k.decisions.map(strip), content: k.content.map(strip),
    components,
    migrations: MIGRATIONS,
    gaps: k.patterns.flatMap((p) => p.gaps.map((g) => ({ pattern: p.id, gap: g }))),
  };
  await mkdir(join(pkg, 'dist/schemas'), { recursive: true });
  await Bun.write(join(pkg, 'dist/knowledge.json'), JSON.stringify(out, null, 2) + '\n');
  for (const f of new Bun.Glob('*.json').scanSync(join(pkg, 'schemas'))) await Bun.write(join(pkg, 'dist/schemas', f), Bun.file(join(pkg, 'schemas', f)));
  console.log(`✓ dist/knowledge.json (${Math.round(JSON.stringify(out).length / 1024)} KB)`);
}

const cmd = Bun.argv[2];
if (cmd === 'check') await check();
else if (cmd === 'build') await build();
else if (cmd === 'design') await import('./generate-design.ts');
else { console.error('usage: cli.ts check | build | design [--check]'); process.exit(2); }
