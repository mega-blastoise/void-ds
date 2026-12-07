// @void-ds/mcp build: snapshot the knowledge (scripts/gen-data.ts), bundle the
// library and the bin for node (runs on bun too), then emit declarations.
import { rm } from "node:fs/promises";
import { join } from "node:path";

const here = (p: string) => join(import.meta.dir, p);
await rm(here("dist"), { recursive: true, force: true });
await import("./scripts/gen-data.ts");
const r = await Bun.build({
  entrypoints: [
    here("src/index.ts"),
    here("src/cli.ts"),
    here("src/preview/index.ts"),
  ],
  outdir: here("dist"),
  target: "node",
  format: "esm",
  splitting: true,
  packages: "external",
});
if (!r.success) throw new AggregateError(r.logs, "Bun.build failed");
// void_preview's browser runtime: one bundle with React + Void (an app asset,
// so its dependencies are bundled in), a shim module per importable specifier,
// and the CSS. The shims re-export the runtime's globals by name, so agent
// code can `import { Button } from '@void-ds/react'` through an import map.
const rt = await Bun.build({
  entrypoints: [here("src/preview/runtime-entry.ts")],
  target: "browser",
  format: "esm",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
if (!rt.success)
  throw new AggregateError(rt.logs, "preview runtime build failed");
await Bun.write(here("dist/preview/runtime.js"), await rt.outputs[0]!.text());
const SHIMS: Record<string, string> = {
  react: "react",
  "react/jsx-runtime": "jsx-runtime",
  "react-dom": "react-dom",
  "react-dom/client": "react-dom-client",
  "@void-ds/react": "void-react",
  "@void-ds/prev": "void-prev",
};
const IDENT = /^[A-Za-z_$][\w$]*$/;
for (const [spec, file] of Object.entries(SHIMS)) {
  const names = Object.keys(await import(spec)).filter(
    (n) => n !== "default" && IDENT.test(n),
  );
  await Bun.write(
    here(`dist/preview/shims/${file}.js`),
    `import "../runtime.js";\nconst m = globalThis.__voidPreview[${JSON.stringify(spec)}];\nexport default m.default ?? m;\nexport const { ${names.join(", ")} } = m;\n`,
  );
}
await Bun.write(
  here("dist/preview/shims.json"),
  JSON.stringify(
    Object.fromEntries(
      Object.entries(SHIMS).map(([s, f]) => [s, `shims/${f}.js`]),
    ),
  ),
);
// Void CSS plus the @void-ds/prev frame layout (prev compositions use both).
await Bun.write(
  here("dist/preview/void.css"),
  `${await Bun.file(here("../css/dist/void.css")).text()}\n${await Bun.file(here("../prev/dist/frame.css")).text()}`,
);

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
console.log(
  "✓ @void-ds/mcp: dist/index.js, dist/cli.js, dist/preview, dist/types",
);
