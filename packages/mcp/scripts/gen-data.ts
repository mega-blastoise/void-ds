// Snapshot of the Void DS knowledge the MCP server serves, written to
// .generated/data.json and bundled into dist (SPEC-AGENTIC §6: "runs offline";
// the published package never reads the monorepo at runtime).
//
//   brands       id, name, tagline, default, fonts
//   overview     the DESIGN.md overview + brands + tones sections (≈ the T0 block)
//   components   manifest entry + knowledge v2 fields + CSS vars + example sources
//   rules        rules v2 (non-deprecated)
//   patterns     knowledge patterns with the recipe source (react) and static markup (html)
//   decisions, content, gaps
//   tokens       every global + sys token, with its description and value
//   colors       sys colour roles resolved to hex per brand × mode
//   pairs        the contrast gate's pairs (fg, bg, min, label)
//   docs         docs pages (path, title, description, body) for void_search
//   design       DESIGN.md
//   migrations   breaking changes between releases (none yet: 0.x has not shipped)

import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { parseSync } from "oxc-parser";

const root = join(import.meta.dir, "..");
const repo = join(root, "../..");
const text = (p: string) => Bun.file(join(repo, p)).text();
const json = async (p: string) => JSON.parse(await text(p));

// ── demos: slice an exported function and the imports it uses ───────────────
const demoDir = join(repo, "apps/docs/src/demos");
const demoCache = new Map<string, string>();
async function demoSource(id: string): Promise<string | undefined> {
  const [file, name] = id.split("/") as [string, string];
  const path = join(demoDir, `${file}.tsx`);
  if (!demoCache.has(path)) demoCache.set(path, await Bun.file(path).text());
  const src = demoCache.get(path)!;
  const { program } = parseSync(path, src, { lang: "tsx" });
  const fn = program.body.find(
    (n: any) =>
      n.type === "ExportNamedDeclaration" && n.declaration?.id?.name === name,
  ) as any;
  if (!fn) return undefined;
  // leading JSDoc
  const before = src.slice(0, fn.start);
  const doc = /\/\*\*[^]*?\*\/\s*$/.exec(before)?.[0] ?? "";
  const body = src.slice(fn.start, fn.end);
  // helpers declared at file level that the function uses (non-exported consts / functions)
  const helpers: string[] = [];
  for (const n of program.body as any[]) {
    const id =
      n.type === "FunctionDeclaration"
        ? n.id?.name
        : n.type === "VariableDeclaration"
          ? n.declarations[0]?.id?.name
          : undefined;
    if (id && new RegExp(`\\b${id}\\b`).test(body))
      helpers.push(src.slice(n.start, n.end));
  }
  const used = (s: string) =>
    new RegExp(`\\b${s}\\b`).test(body + helpers.join("\n"));
  const imports: string[] = [];
  for (const n of program.body as any[]) {
    if (n.type !== "ImportDeclaration") continue;
    const names = n.specifiers
      .map((s: any) => ({
        local: s.local.name,
        text: src.slice(s.start, s.end),
        type: s.importKind === "type",
      }))
      .filter((s: any) => used(s.local));
    if (!names.length) continue;
    const def = n.specifiers.find(
      (s: any) => s.type === "ImportDefaultSpecifier" && used(s.local.name),
    );
    const named = names
      .filter((s: any) => !def || s.local !== def.local.name)
      .map((s: any) => s.text);
    imports.push(
      `import ${def ? def.local.name + (named.length ? ", " : "") : ""}${named.length ? `{ ${named.join(", ")} }` : ""} from '${n.source.value}';`,
    );
  }
  return [imports.join("\n"), helpers.join("\n\n"), doc + body]
    .filter(Boolean)
    .join("\n\n");
}

async function demoMarkup(id: string): Promise<string | undefined> {
  const [file, name] = id.split("/") as [string, string];
  try {
    const mod = await import(join(demoDir, `${file}.tsx`));
    const C = mod[name] as ComponentType | undefined;
    if (!C) return undefined;
    // Format: one element per line keeps it readable and diff-able.
    return renderToStaticMarkup(createElement(C)).replace(/></g, ">\n<");
  } catch {
    return undefined;
  }
}

// ── tokens ──────────────────────────────────────────────────────────────────
type Tok = {
  name: string;
  tier: string;
  type: string;
  value: string;
  description?: string;
};
const tj = await json("packages/tokens/dist/json/tokens.json");
const resolved = await json("packages/tokens/dist/json/resolved.json");
const brandIds = Object.keys(tj.brands) as string[];
const sys = new Map<string, Tok & { values: Record<string, string> }>();
for (const b of brandIds)
  for (const t of tj.brands[b].tokens as Tok[]) {
    if (t.tier !== "sys") continue;
    const cur = sys.get(t.name) ?? { ...t, values: {} };
    cur.description ||= t.description;
    cur.values[b] = t.value;
    sys.set(t.name, cur);
  }
const tokens = [
  ...(tj.global as Tok[]).map((t) => ({
    name: t.name,
    tier: t.tier,
    type: t.type,
    description: t.description ?? "",
    value: t.value,
  })),
  ...[...sys.values()].map((t) => ({
    name: t.name,
    tier: t.tier,
    type: t.type,
    description: t.description ?? "",
    values: t.values,
  })),
];
const colors: Record<string, Record<string, Record<string, string>>> = {};
for (const b of brandIds)
  colors[b] = { light: resolved[b].light, dark: resolved[b].dark };
const contrast = await json("packages/tokens/dist/reports/contrast.json");
const pairs = (
  contrast[brandIds[0]!] as {
    fg: string;
    bg: string;
    min: number;
    label: string;
    mode: string;
  }[]
)
  .filter((p) => p.mode === "light")
  .map(({ fg, bg, min, label }) => ({ fg, bg, min, label }));

const brands = brandIds.map((id) => {
  const b = tj.brands[id];
  return {
    id,
    name: b.name,
    tagline: b.tagline,
    isDefault: !!b.isDefault,
    fonts: b.fonts,
  };
});

// ── components ──────────────────────────────────────────────────────────────
const manifest = await json("packages/react/dist/void.manifest.json");
const knowledge = await json("packages/knowledge/dist/knowledge.json");
const kComp = new Map<string, any>(
  (knowledge.components as any[]).map((c) => [c.name, c]),
);
const varsSrc = await text("packages/react/src/generated/css-vars.ts");
const allVars = [
  ...new Set([...varsSrc.matchAll(/"(--void-[a-z0-9-]+)"/g)].map((m) => m[1]!)),
];
const components = await Promise.all(
  (manifest.components as any[]).map(async (c) => {
    const block = (c.css as string)
      .split("/")
      .at(-1)!
      .replace(/\.css$/, "");
    const examples: Record<string, string> = {};
    for (const id of (c.examples ?? []) as string[]) {
      const s = await demoSource(id);
      if (s) examples[id] = s;
    }
    return {
      ...c,
      tokens: kComp.get(c.name)?.tokens ?? { reads: [] },
      cssVars: allVars.filter((v) => v.startsWith(`--void-${block}-`)),
      exampleSources: examples,
    };
  }),
);

// ── patterns, docs ──────────────────────────────────────────────────────────
const patterns = await Promise.all(
  (knowledge.patterns as any[]).map(async (p) => ({
    ...p,
    code: {
      react: await demoSource(p.demo),
      ...(p.variants.includes("html")
        ? { html: await demoMarkup(p.demo) }
        : {}),
    },
  })),
);

const docs: {
  path: string;
  title: string;
  description: string;
  body: string;
}[] = [];
for (const f of [
  ...new Bun.Glob("**/*.md").scanSync(join(repo, "apps/docs/content")),
].sort()) {
  const src = await text(`apps/docs/content/${f}`);
  const fm = /^---\n([^]*?)\n---\n/.exec(src);
  const field = (k: string) =>
    new RegExp(`^${k}:\\s*(.+)$`, "m")
      .exec(fm?.[1] ?? "")?.[1]
      ?.trim()
      .replace(/^["']|["']$/g, "") ?? "";
  if (f.endsWith("_section.md")) continue;
  docs.push({
    path: f.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "/"),
    title: field("title"),
    description: field("description"),
    body: src.slice(fm?.[0].length ?? 0).trim(),
  });
}

const design = await text("DESIGN.md");
const section = (h: string) => {
  const i = design.indexOf(`\n## ${h}\n`);
  const j = design.indexOf("\n## ", i + 4);
  return i < 0 ? "" : design.slice(i + 1, j < 0 ? undefined : j).trim();
};
const overview = [
  section("Overview"),
  section("Brands"),
  section("Tones"),
].join("\n\n");

const out = {
  version: manifest.version as string,
  brands,
  modes: ["light", "dark"],
  overview,
  theming: manifest.theming,
  css: manifest.css,
  components,
  rules: (knowledge.rules as any[]).filter((r) => !r.deprecated),
  patterns,
  fragments: (JSON.parse(await Bun.file(join(root, "../prev/dist/fragments.json")).text()) as { fragments: unknown[] }).fragments,
  decisions: knowledge.decisions,
  content: knowledge.content,
  gaps: knowledge.gaps,
  tokens,
  colors,
  pairs,
  docs,
  design,
  migrations: (knowledge.migrations ?? []) as {
    from: string;
    to: string;
    summary: string;
    steps: string[];
    codemods: string[];
    renamed: Record<string, string>;
  }[],
};
await mkdir(join(root, ".generated"), { recursive: true });
await Bun.write(join(root, ".generated/data.json"), JSON.stringify(out));
const missing = patterns
  .filter((p) => !p.code.react || (p.variants.includes("html") && !p.code.html))
  .map((p) => p.id);
if (missing.length)
  throw new Error(
    `pattern recipes missing source/markup: ${missing.join(", ")}`,
  );
console.log(
  `✓ @void-ds/mcp data: ${components.length} components, ${out.rules.length} rules, ${patterns.length} patterns, ${tokens.length} tokens, ${docs.length} docs pages (${Math.round(JSON.stringify(out).length / 1024)} KB)`,
);
