// @void-ds/mcp build: snapshot the knowledge (scripts/gen-data.ts), bundle the
// library and the bin for node (runs on bun too), then emit declarations.
import { rm } from "node:fs/promises";
import { join } from "node:path";

const here = (p: string) => join(import.meta.dir, p);
await rm(here("dist"), { recursive: true, force: true });
await import("./scripts/gen-data.ts");
const r = await Bun.build({
  entrypoints: [here("src/index.ts"), here("src/cli.ts")],
  outdir: here("dist"),
  target: "node",
  format: "esm",
  splitting: true,
  packages: "external",
});
if (!r.success) throw new AggregateError(r.logs, "Bun.build failed");
const cli = Bun.file(here("dist/cli.js"));
await Bun.write(cli, `#!/usr/bin/env node\n${await cli.text()}`);
const tsc = Bun.spawnSync(["bunx", "tsc", "-p", "tsconfig.build.json"], {
  cwd: import.meta.dir,
  stdout: "inherit",
  stderr: "inherit",
});
if (tsc.exitCode) process.exit(tsc.exitCode);
// node16 resolution needs explicit extensions in emitted declarations
for (const f of new Bun.Glob("**/*.d.ts").scanSync(here("dist/types"))) {
  const p = here(`dist/types/${f}`);
  const src = await Bun.file(p).text();
  await Bun.write(
    p,
    src.replace(/(from\s+['"])(\.{1,2}\/[^'"]+?)(?<!\.js)(['"])/g, "$1$2.js$3"),
  );
}
console.log("✓ @void-ds/mcp: dist/index.js, dist/cli.js, dist/types");
