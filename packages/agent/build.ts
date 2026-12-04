// @void-ds/agent build: one node-target bundle for the `void-ds` bin (runs on bun too).
import { rm } from "node:fs/promises";
import { join } from "node:path";

const here = (p: string) => join(import.meta.dir, p);
await rm(here("dist"), { recursive: true, force: true });
const r = await Bun.build({
  entrypoints: [here("src/cli.ts")],
  outdir: here("dist"),
  target: "node",
  format: "esm",
  packages: "external",
  naming: "cli.js",
  banner: "#!/usr/bin/env node",
});
if (!r.success) throw new AggregateError(r.logs, "Bun.build failed");
console.log("✓ @void-ds/agent: dist/cli.js");
