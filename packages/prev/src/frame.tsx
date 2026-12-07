// The layout map and frame theme (SPEC-AGENTIC §7.2). prev solves a layout
// (type, columns, a grid position per fragment) and renders it with generated
// inline grid CSS at 100vh. VoidFrame renders the same frame with Void's
// layout CSS (frame.css): sys space tokens, content-height rows, one column in
// narrow containers. It keeps prev's DOM contract (#prev-workspace and
// data-prev-fragment on each cell) so prev's client runtime still finds
// fragments for live updates and interactions.
import type { FragmentDefinition, LayoutType } from '@bundt/prev';
import { ThemeScope, type BrandId, type Mode } from '@void-ds/react';
import { Component, Suspense, type CSSProperties, type ReactNode } from 'react';
import { FragmentError, FragmentSkeleton } from './shell';

export interface FramePosition { row: number; col: number; rowSpan: number; colSpan: number }

/** The parts of a prev Frame VoidFrame reads (a full prev Frame works as is). */
export interface FrameLike {
  id: string;
  layout: { type: LayoutType; columns: number; positions?: Map<string, FramePosition> | Record<string, FramePosition> };
  fragments: { instanceId: string; fragmentId: string; props: Record<string, unknown>; position?: FramePosition | undefined }[];
}

export interface VoidFrameProps {
  frame: FrameLike;
  /** The fragment definitions the frame was composed from (prev's registry list, or the Void pack). */
  fragments: readonly FragmentDefinition[];
  /** Resolved data per fragment instance, as prev's composition engine returns it. */
  data?: Map<string, Record<string, unknown>> | Record<string, Record<string, unknown>>;
  /** Frame theme. Omit both to inherit from the page. Set through ThemeScope, so portals match (PORTAL_SCOPE). */
  brand?: BrandId;
  mode?: Mode;
}

const get = <T,>(m: Map<string, T> | Record<string, T> | undefined, k: string): T | undefined => (m instanceof Map ? m.get(k) : m?.[k]);
const area = (p: FramePosition) => `${p.row} / ${p.col} / ${p.row + p.rowSpan} / ${p.col + p.colSpan}`;

/** Catches a fragment that throws while rendering on the client; on the server, prev's stream error handling applies. */
class FragmentBoundary extends Component<{ name: string; children: ReactNode }, { error?: string }> {
  override state: { error?: string } = {};
  static getDerivedStateFromError(e: unknown) { return { error: e instanceof Error ? e.message : String(e) }; }
  override render() {
    return this.state.error ? <FragmentError title={`${this.props.name} couldn't render`} details={[this.state.error]} /> : this.props.children;
  }
}

function Cell({ instance, def, data }: { instance: FrameLike['fragments'][number]; def: FragmentDefinition | undefined; data: Record<string, unknown> }): ReactNode {
  if (!def) return <FragmentError title={`Unknown fragment "${instance.fragmentId}"`} details={['Register it with the prev server, or pick one from list_fragments.']} />;
  let node: ReactNode;
  try {
    node = def.render({ props: instance.props, data, emit: () => {} } as never);
  } catch (e) {
    return <FragmentError title={`${def.name} couldn't render`} details={[e instanceof Error ? e.message : String(e)]} />;
  }
  return <FragmentBoundary name={def.name}><Suspense fallback={<FragmentSkeleton />}>{node}</Suspense></FragmentBoundary>;
}

export function VoidFrame({ frame, fragments, data, brand, mode }: VoidFrameProps): ReactNode {
  const byId = new Map(fragments.map((f) => [f.id, f]));
  const layout = (
    <div className="void-frame-root">
      <div id="prev-workspace" className="void-frame" data-layout={frame.layout.type} data-frame={frame.id} style={{ '--void-frame-cols': frame.layout.columns } as CSSProperties}>
        {frame.fragments.map((instance) => {
          const pos = instance.position ?? get(frame.layout.positions, instance.instanceId);
          return (
            <section
              key={instance.instanceId}
              className="void-frame__cell"
              data-prev-fragment={instance.instanceId}
              data-prev-fragment-id={instance.fragmentId}
              aria-label={byId.get(instance.fragmentId)?.name}
              style={pos ? ({ '--void-frame-area': area(pos) } as CSSProperties) : undefined}
            >
              <Cell instance={instance} def={byId.get(instance.fragmentId)} data={get(data, instance.instanceId) ?? {}} />
            </section>
          );
        })}
      </div>
    </div>
  );
  return brand || mode ? <ThemeScope {...(brand ? { brand } : {})} {...(mode ? { mode } : {})}>{layout}</ThemeScope> : layout;
}

// ── Preview frames ──
// void_preview (and tests) render a composition without a prev server. This
// places fragments the way prev's layout solver does for each layout type, so
// previews match a real frame closely; a real frame always uses prev's positions.

export interface PreviewComposition {
  layout?: LayoutType;
  fragments: { fragmentId: string; props?: Record<string, unknown>; data?: Record<string, unknown>; position?: FramePosition }[];
}

const autoLayout = (n: number): LayoutType => (n <= 1 ? 'single' : n === 2 ? 'split-horizontal' : n === 3 ? 'primary-detail' : 'dashboard');

export function previewFrame(composition: PreviewComposition, fragments: readonly FragmentDefinition[]): { frame: FrameLike; data: Map<string, Record<string, unknown>> } {
  const n = composition.fragments.length;
  const type = composition.layout ?? autoLayout(n);
  const hints = composition.fragments.map((f) => fragments.find((d) => d.id === f.fragmentId)?.layoutHints);
  const wide = (i: number) => parseFloat(hints[i]?.minWidth ?? '0') > 50;
  let columns = 1;
  const pos: FramePosition[] = [];
  if (type === 'single' || type === 'split-vertical') {
    composition.fragments.forEach((_, i) => pos.push({ row: i + 1, col: 1, rowSpan: 1, colSpan: 1 }));
  } else if (type === 'split-horizontal') {
    columns = n;
    composition.fragments.forEach((_, i) => pos.push({ row: 1, col: i + 1, rowSpan: 1, colSpan: 1 }));
  } else if (type === 'primary-detail') {
    columns = 3;
    const primary = Math.max(0, hints.findIndex((h) => h?.priority === 'primary'));
    let row = 1;
    composition.fragments.forEach((_, i) => pos.push(i === primary ? { row: 1, col: 1, rowSpan: Math.max(n - 1, 1), colSpan: 2 } : { row: row++, col: 3, rowSpan: 1, colSpan: 1 }));
  } else {
    // grid, dashboard, custom: row-major, wide fragments take two columns.
    columns = type === 'grid' ? Math.max(1, Math.ceil(Math.sqrt(n))) : 3;
    let row = 1, col = 1;
    composition.fragments.forEach((_, i) => {
      const span = wide(i) && columns > 1 ? 2 : 1;
      if (col + span - 1 > columns) { row++; col = 1; }
      pos.push({ row, col, rowSpan: 1, colSpan: span });
      col += span;
      if (col > columns) { row++; col = 1; }
    });
  }
  const data = new Map<string, Record<string, unknown>>();
  const frame: FrameLike = {
    id: 'preview',
    layout: { type, columns },
    fragments: composition.fragments.map((f, i) => {
      const instanceId = `f${i}`;
      if (f.data) data.set(instanceId, f.data);
      return { instanceId, fragmentId: f.fragmentId, props: f.props ?? {}, position: f.position ?? pos[i] };
    }),
  };
  return { frame, data };
}
