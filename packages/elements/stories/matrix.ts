// Story-only helper: the same table markup/styles as packages/react/stories/Matrix.tsx,
// so React and element stories can be pixel-diffed for parity.
import { html, type TemplateResult } from 'lit';

const label = 'font: 600 11px/1 var(--void-sys-font-ui); letter-spacing: 0.06em; text-transform: uppercase; color: var(--void-sys-color-text-muted);';
export function matrix(cols: string[], rows: [string, TemplateResult[]][]): TemplateResult {
  return html`<table style="border-collapse: collapse">
    <thead><tr><th></th>${cols.map((c) => html`<th style="${label} padding: 8px 12px; text-align: left">${c}</th>`)}</tr></thead>
    <tbody>${rows.map(([name, cells]) => html`<tr style="border-top: 1px dashed var(--void-sys-color-border-subtle)"><th style="${label} padding: 12px; text-align: left; white-space: nowrap">${name}</th>${cells.map((c) => html`<td style="padding: 12px">${c}</td>`)}</tr>`)}</tbody>
  </table>`;
}
export const row = (content: TemplateResult) => html`<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">${content}</div>`;
