import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import '@void-ds/elements';
import { matrix } from './matrix';

const meta = { title: 'Elements/void-button', tags: ['autodocs'], component: 'void-button' } satisfies Meta;
export default meta;
type Story = StoryObj;

const rows: [string, Record<string, string>][] = [
  ['Solid', {}], ['Secondary', { variant: 'secondary' }], ['Soft', { variant: 'soft' }], ['Outline', { variant: 'outline' }],
  ['Ghost · neutral', { variant: 'ghost', tone: 'neutral' }], ['Ghost', { variant: 'ghost' }], ['Plain', { variant: 'plain' }],
  ['Solid · neutral', { tone: 'neutral' }], ['Danger', { variant: 'danger' }], ['Soft · danger', { variant: 'soft', tone: 'danger' }],
];
const btn = (p: Record<string, string>, extra: Record<string, string> = {}) => {
  const a = { ...p, ...extra };
  return html`<void-button variant=${a.variant ?? nothing} tone=${a.tone ?? nothing} ?disabled=${'disabled' in a} ?loading=${'loading' in a}>Action</void-button>`;
};
/** data-force must reach the native button the element creates; the play function forwards it. */
const forced = (p: Record<string, string>, state: string) => html`<void-button variant=${p.variant ?? nothing} tone=${p.tone ?? nothing} data-force-inner=${state}>Action</void-button>`;

/** Same matrix as the React "Button / States" story (parity check). */
export const States: Story = {
  render: () => matrix(['Default', 'Hover', 'Focus', 'Active', 'Disabled', 'Loading'], rows.map(([n, p]) => [n, [btn(p), forced(p, 'hover'), forced(p, 'focus'), forced(p, 'active'), btn(p, { disabled: '' }), btn(p, { loading: '' })]])),
  play: async ({ canvasElement }) => {
    // forward data-force to the inner native button (stories only)
    for (const el of canvasElement.querySelectorAll<HTMLElement>('void-button[data-force-inner]')) el.querySelector('button')?.setAttribute('data-force', el.getAttribute('data-force-inner')!);
  },
};
export const Sizes: Story = {
  render: () => html`<div style="display: flex; gap: 12px; align-items: center">${['xs', 'sm', 'md', 'lg'].map((s) => html`<void-button size=${s}>Button</void-button>`)}<void-button variant="secondary" shape="pill">Pill</void-button></div>`,
};
export const InAForm: Story = {
  render: () => html`<form @submit=${(e: Event) => { e.preventDefault(); (e.target as HTMLFormElement).querySelector('output')!.textContent = 'Submitted'; }}><void-button type="submit">Submit</void-button> <output></output></form>`,
};
