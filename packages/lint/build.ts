// @void-ds/lint build: snapshot Void's data, bundle each entry for node (runs on
// bun too), and emit declarations with tsc. oxc-parser, stylelint and
// postcss-value-parser stay external; the data snapshot is bundled in.
import { $ } from "bun";
import { rm } from "node:fs/promises";
import { join } from "node:path";

const here = (p: string) => join(import.meta.dir, p);
await $`bun ${here("scripts/gen-data.ts")}`.quiet();
await rm(here("dist"), { recursive: true, force: true });
const r = await Bun.build({
  entrypoints: ["src/index.ts", "src/eslint.ts", "src/stylelint-app.ts"].map(
    here,
  ),
  outdir: here("dist"),
  target: "node",
  format: "esm",
  splitting: true,
  packages: "external",
  naming: { entry: "[name].js", chunk: "chunks/[name]-[hash].js" },
});
if (!r.success) throw new AggregateError(r.logs, "Bun.build failed");
await $`${here("../../node_modules/.bin/tsc")} -p ${here("tsconfig.build.json")}`;
// node16 resolution needs explicit extensions in declarations: './check' → './check.js'
for (const f of new Bun.Glob("**/*.d.ts").scanSync(here("dist/types"))) {
  const p = here(`dist/types/${f}`);
  const src = await Bun.file(p).text();
  await Bun.write(
    p,
    src.replace(
      /(from\s+|import\()(['"])(\.{1,2}\/[^'"]+?)(?<!\.js)\2/g,
      "$1$2$3.js$2",
    ),
  );
}
console.log(`✓ @void-ds/lint: ${r.outputs.length} files`);
