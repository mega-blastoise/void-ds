// Dev server: rebuild on change (in a fresh process, so demo/layout edits apply), serve dist/.
//   bun dev.ts [--port 4321]
import { watch } from 'node:fs';
import { join } from 'node:path';

const here = (p: string) => new URL(p, import.meta.url).pathname;
const port = Number(Bun.argv[Bun.argv.indexOf('--port') + 1]) || 4321;
let building: Promise<void> | null = null, again = false;

async function rebuild() {
  if (building) { again = true; return; }
  building = (async () => {
    const p = Bun.spawn(['bun', here('build.tsx')], { stdout: 'inherit', stderr: 'inherit' });
    await p.exited;
  })();
  await building;
  building = null;
  if (again) { again = false; await rebuild(); }
}

await rebuild();
for (const dir of ['content', 'src']) watch(here(dir), { recursive: true }, () => void rebuild());

Bun.serve({
  port,
  async fetch(req) {
    let path = decodeURIComponent(new URL(req.url).pathname);
    if (path.endsWith('/')) path += 'index.html';
    let file = Bun.file(join(here('dist'), path));
    if (!(await file.exists())) file = Bun.file(join(here('dist'), path, 'index.html'));
    if (await file.exists()) return new Response(file);
    return new Response(Bun.file(join(here('dist'), '404.html')), { status: 404, headers: { 'content-type': 'text/html' } });
  },
});
console.log(`docs → http://localhost:${port}`);
