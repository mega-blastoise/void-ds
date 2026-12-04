// Story-only helpers (never shipped): labelled state matrices like the stickersheet.
import type { HTMLAttributes, ReactNode } from 'react';

const label = { font: '600 11px/1 var(--void-sys-font-ui)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--void-sys-color-text-muted)' } as const;

export function Matrix({ cols, rows }: { cols: string[]; rows: [string, ReactNode[]][] }) {
  return (
    // eslint-disable-next-line void/import-not-reimplement -- story-only state matrix: layout grid, not data
    <table style={{ borderCollapse: 'collapse' }}>
      <thead>
        <tr><th />{cols.map((c) => <th key={c} style={{ ...label, padding: 'var(--void-sys-space-2) var(--void-sys-space-3)', textAlign: 'left' }}>{c}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(([name, cells]) => (
          <tr key={name} style={{ borderTop: '1px dashed var(--void-sys-color-border-subtle)' }}>
            <th style={{ ...label, padding: 'var(--void-sys-space-3)', textAlign: 'left', whiteSpace: 'nowrap' }}>{name}</th>
            {cells.map((c, i) => <td key={i} style={{ padding: 'var(--void-sys-space-3)' }}>{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Row({ children, gap = 12 }: { children: ReactNode; gap?: number }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap }}>{children}</div>;
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ display: 'grid', gap: 'var(--void-sys-space-3)', marginBottom: 'var(--void-sys-space-8)' }}>
      <span style={label}>{title}</span>
      {children}
    </section>
  );
}

/** States forced with data-force (Storybook loads the generated force-states.css). */
const force = (state: string) => ({ 'data-force': state }) as unknown as HTMLAttributes<HTMLElement>;
export const forced = { hover: force('hover'), focus: force('focus'), active: force('active') };
