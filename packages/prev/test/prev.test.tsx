// @void-ds/prev (SPEC-AGENTIC §7.2, A6). Unit tests render every fragment on
// the server; the integration tests drive the real published @bundt/prev
// (0.3.0) building blocks, including its own compose_frame MCP tool. The
// in-browser check (axe + untokened colours in all 6 themes) lives in
// @void-ds/mcp's preview tests, which render prev compositions in Chrome.
import { describe, expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { z } from 'zod';
import { describe as describeFragment, previewFrame, VOID_FRAGMENTS, VoidFrame, voidFragments } from '../src/index';
import { PATTERNS } from '../src/generated/patterns';
import { renderVoidFrame, voidCss } from '../src/server';

const html = (node: React.ReactNode) => renderToStaticMarkup(<>{node}</>);
const render = (id: string, props: unknown, data: unknown) => html(VOID_FRAGMENTS.find((f) => f.id === id)!.render({ props, data, emit: () => {} } as never));
/** Inline styles may carry layout custom properties; never a colour. */
const inlineColours = (markup: string) => [...markup.matchAll(/style="([^"]*)"/g)].map((m) => m[1]!).filter((s) => /(^|;)\s*(color|background-color|background|border(-[a-z]+)?-color|fill|stroke|outline-color)\s*:|#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(/i.test(s));

describe('the fragment pack', () => {
  test('ten fragments with unique void- ids, prev-shaped definitions and pattern-led descriptions', () => {
    expect(VOID_FRAGMENTS).toHaveLength(10);
    expect(new Set(VOID_FRAGMENTS.map((f) => f.id)).size).toBe(10);
    for (const f of VOID_FRAGMENTS) {
      expect(f.id).toMatch(/^void-[a-z-]+$/);
      expect(typeof f.render).toBe('function');
      expect(f.tags!.length).toBeGreaterThan(3);
      for (const d of Object.values(f.data)) expect(typeof d.source).toBe('string');
      for (const i of Object.values(f.interactions)) expect(i.payload).toBeInstanceOf(z.ZodType);
      if (f.void.pattern) expect(f.description).toContain(PATTERNS[f.void.pattern]!.intent);
    }
    expect(() => describeFragment('no-such-pattern', 'x')).toThrow(/unknown Void pattern/);
  });

  test('every prop has a default: intent compositions (props {}) parse', () => {
    for (const f of VOID_FRAGMENTS) expect(f.void.props.safeParse({}).success, f.id).toBe(true);
  });

  test('every example renders Void components with no inline colours and no shell fallback', () => {
    for (const f of VOID_FRAGMENTS) {
      const markup = render(f.id, f.void.example.props ?? {}, f.void.example.data);
      expect(markup, f.id).toContain('class="void-');
      expect(markup, f.id).not.toContain('void-empty-state" data-variant="dashed"');
      expect(markup, f.id).not.toContain('data-tone="danger"><');
      expect(inlineColours(markup), f.id).toEqual([]);
    }
  });

  test('interactions become prev click attributes', () => {
    const markup = render('void-empty-state', { title: 'No projects', actionLabel: 'Create project' }, {});
    expect(markup).toContain('data-prev-interaction="action"');
    expect(markup).toContain('data-prev-payload="{}"');
    const table = render('void-data-table', { pageSize: 1 }, { rows: [{ a: 1 }, { a: 2 }] });
    expect(table).toContain('data-prev-payload="{&quot;page&quot;:2}"');
    expect(table).toContain('data-prev-interaction="sort"');
  });

  test('missing data renders the empty state; bad data and bad props render a plain-words error', () => {
    expect(render('void-data-table', {}, {})).toContain('No rows yet');
    const bad = render('void-stat-group', {}, { stats: [{ label: 'Revenue' }] });
    expect(bad).toContain('Stat group: &quot;stats&quot; doesn&#x27;t match');
    expect(bad).toContain('0.value');
    expect(render('void-alert-banner', { tone: 'purple' }, {})).toContain('Alert banner: invalid props');
    // Optional data stays optional.
    expect(render('void-alert-banner', { message: 'Saved' }, {})).toContain('Saved');
  });

  test('article bodies are plain text: markup in the data is escaped, never injected', () => {
    const markup = render('void-article', {}, { article: { title: 'T', body: '<img src=x onerror=alert(1)>\n\n## Head\n\n- a\n- b' } });
    expect(markup).not.toContain('<img');
    expect(markup).toContain('&lt;img');
    expect(markup).toContain('<h2>Head</h2>');
    expect(markup).toContain('<li>a</li>');
  });

  test('voidFragments() themes and styles prev’s stock frames from the outside', () => {
    const plain = voidFragments();
    expect(plain.map((f) => f.id)).toEqual(VOID_FRAGMENTS.map((f) => f.id));
    const [themed] = voidFragments({ brand: 'neon', mode: 'dark', css: '.x{}', only: ['void-empty-state'] });
    const markup = html(themed!.render({ props: {}, data: {}, emit: () => {} } as never));
    expect(markup).toContain('data-void-brand="neon"');
    expect(markup).toContain('data-void-mode="dark"');
  });
});

describe('layout map', () => {
  const ids = (n: number, id = 'void-empty-state') => Array.from({ length: n }, () => ({ fragmentId: id }));
  test('preview placement follows prev’s solver per layout type', () => {
    const pos = (c: Parameters<typeof previewFrame>[0]) => previewFrame(c, VOID_FRAGMENTS).frame.fragments.map((f) => f.position);
    expect(previewFrame({ fragments: ids(1) }, VOID_FRAGMENTS).frame.layout).toEqual({ type: 'single', columns: 1 });
    expect(pos({ fragments: ids(2) })).toEqual([{ row: 1, col: 1, rowSpan: 1, colSpan: 1 }, { row: 1, col: 2, rowSpan: 1, colSpan: 1 }]);
    // primary-detail: the primary-hinted fragment spans two columns and every detail row.
    const pd = pos({ fragments: [{ fragmentId: 'void-list' }, { fragmentId: 'void-data-table' }, { fragmentId: 'void-detail-card' }] });
    expect(pd[1]).toEqual({ row: 1, col: 1, rowSpan: 2, colSpan: 2 });
    expect(pd[0]).toEqual({ row: 1, col: 3, rowSpan: 1, colSpan: 1 });
    expect(pos({ layout: 'dashboard', fragments: ids(4) }).map((p) => `${p!.row},${p!.col}`)).toEqual(['1,1', '1,2', '1,3', '2,1']);
  });

  test('VoidFrame keeps prev’s DOM contract and places cells with tokens, not inline grid CSS', () => {
    const { frame, data } = previewFrame({ fragments: [{ fragmentId: 'void-stat-group', data: VOID_FRAGMENTS[1]!.void.example.data }, { fragmentId: 'nope' }] }, VOID_FRAGMENTS);
    const markup = html(<VoidFrame frame={frame} fragments={VOID_FRAGMENTS} data={data} brand="editorial" mode="light" />);
    expect(markup).toContain('id="prev-workspace"');
    expect(markup).toContain('data-prev-fragment="f0"');
    expect(markup).toContain('data-prev-fragment-id="void-stat-group"');
    expect(markup).toContain('--void-frame-area:1 / 1 / 2 / 2');
    expect(markup).toContain('data-void-brand="editorial"');
    expect(markup).toContain('Unknown fragment &quot;nope&quot;');
    expect(markup).not.toMatch(/grid-template|100vh/);
  });

  test('frame.css uses sys space tokens and Void cascade layers', async () => {
    const css = await Bun.file(new URL('../src/frame.css', import.meta.url)).text();
    expect(css).toContain('@layer void.components');
    expect(css).toContain('var(--void-sys-space-4)');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|\d+px/i);
    expect(voidCss()).toContain('.void-frame');
    expect(voidCss()).toContain('.void-button');
  });
});

describe('against the real @bundt/prev 0.3', async () => {
  const prev = await import('@bundt/prev/server');
  const example = (id: string) => VOID_FRAGMENTS.find((f) => f.id === id)!.void.example.data;
  const source = (id: string, value: unknown, tags: string[] = []) => ({ id, name: id, tags, params: z.object({}), returns: z.any(), fetch: async () => value });
  const setup = () => {
    const fragments = prev.createFragmentRegistry(voidFragments());
    const sources = prev.createDataSourceRegistry([
      source('rows', example('void-data-table').rows, ['table']),
      source('stats', example('void-stat-group').stats, ['stats']),
      source('events', example('void-activity-feed').events, ['activity']),
    ]);
    const engine = prev.createCompositionEngine(fragments, sources);
    const db = prev.createDatabase(':memory:');
    const sessions = prev.createSessionManager(db);
    const ws = prev.createWebSocketHandler(engine, sessions, db, fragments, sources);
    const mcp = prev.createMcpHandler(engine, sessions, fragments, sources, ws);
    return { fragments, engine, ws, mcp };
  };

  test('the registry accepts the pack and list_fragments returns Void’s descriptions', async () => {
    const { mcp } = setup();
    const r = await mcp.handleToolCall('list_fragments', { filter: { search: 'table' } });
    const listed = JSON.parse(r.content[0]!.text) as { fragments: { id: string; description: string }[] };
    const table = listed.fragments.find((f) => f.id === 'void-data-table')!;
    expect(table.description).toContain(PATTERNS['table-toolbar']!.intent);
  });

  test('compose_frame from an intent produces a Void-styled frame with no inline colours', async () => {
    const { mcp, ws } = setup();
    const r = await mcp.handleToolCall('compose_frame', { composition: { type: 'intent', description: 'a dashboard of project stats, a records table and recent activity' } });
    expect(r.isError, r.content[0]!.text).toBeFalsy();
    const { frameId } = JSON.parse(r.content[0]!.text) as { frameId: string };
    const state = ws.frameStates.get(frameId)!;
    const picked = state.frame.fragments.map((f) => f.fragmentId);
    expect(picked).toEqual(expect.arrayContaining(['void-stat-group', 'void-data-table', 'void-activity-feed']));
    const markup = await new Response(await renderVoidFrame(state.frame, VOID_FRAGMENTS, state.resolvedData, { brand: 'neon', mode: 'dark' })).text();
    expect(markup).toContain('<html lang="en" data-void-brand="neon" data-void-mode="dark">');
    for (const f of state.frame.fragments) expect(markup).toContain(`data-prev-fragment="${f.instanceId}"`);
    expect(markup).toContain('Northwind'); // data-table rows came through prev's data binder
    expect(markup).toContain('/prev/client.js');
    expect(inlineColours(markup)).toEqual([]);
  });

  test('prev’s own renderFrame renders the pack too (stock frames, themed from the outside)', async () => {
    const { engine } = setup();
    const themed = voidFragments({ brand: 'signal', mode: 'light', css: voidCss(), only: ['void-data-table'] });
    const registry = prev.createFragmentRegistry(themed);
    const result = await engine.compose({ fragments: [{ fragmentId: 'void-data-table', props: { title: 'Projects' }, data: { rows: { source: 'rows', params: {} } } }] }, 's');
    const markup = await new Response(await prev.renderFrame(result.frame, registry, result.resolvedData)).text();
    expect(markup).toContain('class="void-card"');
    expect(markup).toContain('data-void-mode="light"');
    expect(markup).toMatch(/<style[^>]*data-precedence="void"/);
  });
});
