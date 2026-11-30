// A live example: the demo is server-rendered on its own React root (so it can
// hydrate as an island with matching useId values) and its source is shown
// beneath it, sliced straight from src/demos/<file>.tsx — the code you read is
// the code that ran.

import { Card, Pre } from '@void-ds/react';
import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { demos } from './demos';

export interface RenderContext { islands: number }

const sourceCache = new Map<string, Map<string, string>>();

/** `export function Name() {…}` blocks of a demo file, keyed by Name. */
export function demoSources(file: string): Map<string, string> {
  const hit = sourceCache.get(file);
  if (hit) return hit;
  const src = readFileSync(new URL(`./demos/${file}.tsx`, import.meta.url), 'utf8');
  const out = new Map<string, string>();
  const starts = [...src.matchAll(/^export function (\w+)/gm)];
  starts.forEach((m, i) => {
    const end = starts[i + 1]?.index ?? src.length;
    // drop a JSDoc / comment block that belongs to the next export
    const block = src.slice(m.index, end).replace(/\n(\/\*\*[\s\S]*?\*\/|\/\/[^\n]*\n)*\s*$/, '').trimEnd();
    out.set(m[1]!, block.replace(/^export /, ''));
  });
  sourceCache.set(file, out);
  return out;
}

export function demoComponent(id: string) {
  const [file, name] = id.split('/') as [string, string];
  const mod = demos[file as keyof typeof demos] as Record<string, unknown> | undefined;
  const Comp = mod?.[name];
  if (typeof Comp !== 'function') throw new Error(`Unknown demo "${id}" (expected export ${name} in src/demos/${file}.tsx)`);
  return Comp as () => React.ReactNode;
}

export function Demo({ id, ctx }: { id: string; ctx: RenderContext }) {
  const Comp = demoComponent(id);
  const [file, name] = id.split('/') as [string, string];
  const source = demoSources(file).get(name) ?? '';
  const prefix = `d${++ctx.islands}-`;
  const html = renderToString(<Comp />, { identifierPrefix: prefix });
  return (
    <Card variant="outline" className="docs-demo">
      <div className="docs-demo__preview" data-island="demo" data-demo={id} data-prefix={prefix} dangerouslySetInnerHTML={{ __html: html }} />
      <Pre className="docs-demo__code" data-language="tsx"><code>{source}</code></Pre>
    </Card>
  );
}

/** A demo without its source (e.g. the home-page hero). */
export function Island({ id, ctx, className }: { id: string; ctx: RenderContext; className?: string }) {
  const Comp = demoComponent(id);
  const prefix = `d${++ctx.islands}-`;
  return <div className={className} data-island="demo" data-demo={id} data-prefix={prefix} dangerouslySetInnerHTML={{ __html: renderToString(<Comp />, { identifierPrefix: prefix }) }} />;
}
