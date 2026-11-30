import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@void-ds/elements';
import { matrix, row } from './matrix';

const meta = { title: 'Elements/Catalogue' } satisfies Meta;
export default meta;
type Story = StoryObj;

const tones: [string, string | undefined][] = [['Neutral', undefined], ['Accent', 'accent'], ['Info', 'info'], ['Success', 'success'], ['Warning', 'warning'], ['Danger', 'danger']];
/** Same matrix as the React "Badge / Variants by tone" story. */
export const Badges: Story = {
  render: () => matrix(tones.map(([n]) => n), ['surface', 'soft', 'solid', 'outline', 'dot'].map((v) => [v, tones.map(([n, t]) => html`<void-badge variant=${v} tone=${t ?? ''}>${n}</void-badge>`)])),
};
export const CardsAndAlerts: Story = {
  render: () => html`<div style="display: grid; gap: 16px; max-width: 520px">
    <void-card><div class="void-card__header"><div><h3 class="void-card__title">Gardevoir ex</h3><p class="void-card__description">Standard · 60 cards</p></div></div>
      <div class="void-card__body"><p class="void-text" data-size="sm">Psychic engine.</p></div>
      <div class="void-card__footer"><void-button variant="secondary" size="sm">Duplicate</void-button><void-button size="sm">Open deck</void-button></div></void-card>
    <void-card interactive variant="elevated"><p class="void-eyebrow">Interactive</p><p class="void-text" data-size="sm">Focusable card.</p></void-card>
    ${['info', 'success', 'warning', 'danger'].map((t) => html`<void-alert tone=${t} variant="surface"><div class="void-alert__title">${t} alert</div><div class="void-alert__body">Tone icon added automatically.</div></void-alert>`)}
  </div>`,
};
export const Feedback: Story = {
  render: () => html`<div style="display: grid; gap: 16px; max-width: 480px">
    ${row(html`<void-spinner size="sm"></void-spinner><void-spinner></void-spinner><void-spinner size="lg"></void-spinner><void-spinner size="xl"></void-spinner>`)}
    <void-progress value="35" aria-label="Syncing"></void-progress>
    <void-progress value="100" tone="success" aria-label="Done"></void-progress>
    <void-progress aria-label="Indeterminate"></void-progress>
    <void-separator></void-separator>
    ${row(html`<span>Left</span><void-separator orientation="vertical"></void-separator><span>Right</span>`)}
  </div>`,
};
export const Switches: Story = {
  render: () => row(html`<void-switch aria-label="Off"></void-switch><void-switch checked aria-label="On"></void-switch><void-switch disabled aria-label="Disabled"></void-switch><void-switch checked size="sm" aria-label="Small"></void-switch><void-switch checked size="lg" aria-label="Large"></void-switch>`),
};
export const Tabs: Story = {
  render: () => html`<div style="display: grid; gap: 24px">
    <void-tabs value="overview"><void-tab value="overview">Overview</void-tab><void-tab value="matchups">Matchups <span class="void-tabs__count">12</span></void-tab><void-tab value="replays" disabled>Replays</void-tab>
      <void-tab-panel value="overview">Win rate 58% across 42 games.</void-tab-panel><void-tab-panel value="matchups">vs Lost Box: 6–3.</void-tab-panel></void-tabs>
    <void-tabs value="week" variant="enclosed"><void-tab value="day">Day</void-tab><void-tab value="week">Week</void-tab><void-tab value="month">Month</void-tab></void-tabs>
  </div>`,
};
export const ThemeSwitcher: Story = {
  render: () => html`<div id="sb-theme-target" style="padding: 16px; background: var(--void-sys-color-surface-0)">${row(html`<void-theme-switcher target="#sb-theme-target" storage-key=""></void-theme-switcher><void-theme-switcher control="brand" target="#sb-theme-target" storage-key=""></void-theme-switcher>`)}<p class="void-text">Switch to re-theme this panel.</p></div>`,
};
