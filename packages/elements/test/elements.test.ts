import { beforeAll, describe, expect, test } from 'bun:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Alert, Badge, Button, Card, Spinner, Switch } from '@void-ds/react';

beforeAll(async () => {
  await import('../src/index');
});

/** Parse detached, then insert (children exist at connect time — like innerHTML in browsers). */
const mount = (html: string) => {
  document.body.replaceChildren();
  const host = document.createElement('div');
  host.innerHTML = html;
  const el = host.firstElementChild as HTMLElement;
  document.body.append(el);
  return el;
};
const fromReact = (el: ReturnType<typeof h>) => {
  const t = document.createElement('template');
  t.innerHTML = renderToStaticMarkup(el);
  return t.content.firstElementChild as HTMLElement;
};
/** Class list + data-* / role / aria-* (minus generated ids), recursively — the cross-framework contract (SPEC §6.2). */
function shape(el: Element): unknown {
  const attrs = [...el.attributes]
    .filter((a) => /^(data-|role$|aria-(?!controls|labelledby|describedby))/.test(a.name) && !a.name.startsWith('data-void-auto'))
    .map((a) => `${a.name}=${a.value}`)
    .sort();
  return { class: [...el.classList].sort().join(' '), attrs, children: [...el.children].map(shape) };
}

describe('parity with @void-ds/react (same classes and data attributes)', () => {
  test('button: variants, sizes, flags', () => {
    const el = mount('<void-button variant="secondary" tone="danger" size="sm" shape="pill">Save</void-button>');
    const react = fromReact(h(Button, { variant: 'secondary', tone: 'danger', size: 'sm', shape: 'pill' }, 'Save'));
    expect(shape(el.querySelector('button')!)).toEqual(shape(react));
    const def = mount('<void-button variant="solid" size="md">Go</void-button>').querySelector('button')!;
    expect(shape(def)).toEqual(shape(fromReact(h(Button, null, 'Go'))));
  });
  test('button loading: spinner + wrapped label, aria-busy, clicks blocked', () => {
    const el = mount('<void-button loading>Save deck</void-button>');
    const b = el.querySelector('button')!;
    expect(shape(b)).toEqual(shape(fromReact(h(Button, { loading: true }, 'Save deck'))));
    let clicked = 0;
    el.addEventListener('click', () => clicked++);
    b.click();
    expect(clicked).toBe(0);
    el.removeAttribute('loading');
    expect(b.querySelector('.void-spinner')).toBeNull();
    expect(b.textContent).toBe('Save deck');
  });
  test('badge, card, spinner, alert', () => {
    expect(shape(mount('<void-badge variant="dot" tone="success" shape="pill">Online</void-badge>'))).toEqual(shape(fromReact(h(Badge, { variant: 'dot', tone: 'success', shape: 'pill' }, 'Online'))));
    expect(shape(mount('<void-card variant="elevated" size="sm"></void-card>'))).toEqual(shape(fromReact(h(Card, { variant: 'elevated', size: 'sm' }))));
    expect(shape(mount('<void-spinner size="lg"></void-spinner>'))).toEqual(shape(fromReact(h(Spinner, { size: 'lg' }))));
    const alert = mount('<void-alert tone="danger" variant="surface"><div class="void-alert__title">Illegal list</div><div class="void-alert__body">5 copies</div></void-alert>');
    expect(shape(alert)).toEqual(shape(fromReact(h(Alert, { tone: 'danger', variant: 'surface', title: 'Illegal list' }, '5 copies'))));
  });
  test('switch structure matches Radix Switch', () => {
    const el = mount('<void-switch checked size="sm" aria-label="Images"></void-switch>');
    const react = fromReact(h(Switch, { defaultChecked: true, size: 'sm', 'aria-label': 'Images' }));
    expect(shape(el.querySelector('button')!)).toEqual(shape(react));
  });
});

describe('behaviour', () => {
  test('void-button submits a form natively', () => {
    let submitted = false;
    const form = mount('<form><void-button type="submit">Save</void-button></form>') as HTMLFormElement;
    form.addEventListener('submit', (e) => { e.preventDefault(); submitted = true; });
    form.querySelector('button')!.click();
    expect(submitted).toBe(true);
  });
  test('void-switch toggles, fires change, reflects aria-checked', () => {
    const el = mount('<void-switch aria-label="Images"></void-switch>');
    const b = el.querySelector('button')!;
    let detail: unknown;
    el.addEventListener('change', (e) => (detail = (e as CustomEvent).detail));
    b.click();
    expect(b.getAttribute('aria-checked')).toBe('true');
    expect(b.dataset.state).toBe('checked');
    expect(detail).toEqual({ checked: true });
    el.setAttribute('disabled', '');
    b.click();
    expect(el.hasAttribute('checked')).toBe(true);
  });
  test('void-tabs: roles, ids, arrow keys (automatic activation), hidden panels', () => {
    const el = mount(`<void-tabs value="a" variant="pills">
      <void-tab value="a">A</void-tab><void-tab value="b">B</void-tab><void-tab value="c" disabled>C</void-tab>
      <void-tab-panel value="a">Panel A</void-tab-panel><void-tab-panel value="b">Panel B</void-tab-panel></void-tabs>`);
    const list = el.querySelector('[role=tablist]')!;
    expect(list.className).toBe('void-tabs__list');
    expect(list.getAttribute('data-variant')).toBe('pills');
    const [a, b] = [...el.querySelectorAll<HTMLElement>('void-tab')];
    expect(a!.getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById(a!.getAttribute('aria-controls')!)!.textContent).toBe('Panel A');
    a!.focus();
    a!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(el.getAttribute('value')).toBe('b');
    expect(b!.dataset.state).toBe('active');
    expect((el.querySelector('void-tab-panel[value=a]') as HTMLElement).hidden).toBe(true);
    // disabled tab is skipped: ArrowRight from b wraps to a
    b!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(el.getAttribute('value')).toBe('a');
  });
  test('void-progress: aria + data-state + indeterminate', () => {
    const el = mount('<void-progress value="35" aria-label="Sync"></void-progress>');
    expect(el.getAttribute('role')).toBe('progressbar');
    expect(el.getAttribute('aria-valuenow')).toBe('35');
    expect(el.dataset.state).toBe('loading');
    expect((el.firstElementChild as HTMLElement).style.transform).toBe('translateX(-65%)');
    el.removeAttribute('value');
    expect(el.dataset.state).toBe('indeterminate');
    el.setAttribute('value', '100');
    expect(el.dataset.state).toBe('complete');
  });
  test('void-separator decorative vs semantic', () => {
    const el = mount('<void-separator orientation="vertical" semantic></void-separator>');
    expect([el.getAttribute('role'), el.getAttribute('aria-orientation'), el.dataset.orientation]).toEqual(['separator', 'vertical', 'vertical']);
  });
  test('void-theme-switcher writes attributes and persists in the theme-script format', () => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-void-mode');
    const el = mount('<void-theme-switcher></void-theme-switcher>');
    const items = [...el.querySelectorAll<HTMLButtonElement>('.void-segmented__item')];
    expect(items.map((i) => i.textContent)).toEqual(['Light', 'Dark', 'System']);
    expect(items[2]!.getAttribute('aria-checked')).toBe('true');
    items[1]!.click();
    expect(document.documentElement.getAttribute('data-void-mode')).toBe('dark');
    expect(JSON.parse(localStorage.getItem('void-ds-theme')!)).toEqual({ mode: 'dark' });
    const brand = mount('<void-theme-switcher control="brand"></void-theme-switcher>');
    brand.querySelector<HTMLButtonElement>('[data-value=neon]')!.click();
    expect(document.documentElement.getAttribute('data-void-brand')).toBe('neon');
  });
  test('children that arrive after connection are adopted (streaming parser / frameworks)', async () => {
    document.body.replaceChildren();
    const btn = document.createElement('void-button');
    document.body.append(btn);
    btn.append('Late label');
    const tabs = document.createElement('void-tabs');
    tabs.setAttribute('value', 'x');
    document.body.append(tabs);
    tabs.insertAdjacentHTML('beforeend', '<void-tab value="x">X</void-tab><void-tab-panel value="x">P</void-tab-panel>');
    await new Promise((r) => setTimeout(r, 0));
    expect(btn.querySelector('button')!.textContent).toBe('Late label');
    expect(tabs.querySelector('[role=tablist] > void-tab')!.getAttribute('aria-selected')).toBe('true');
  });

  test('double registration is a no-op', async () => {
    await import('../src/elements/button');
    expect(customElements.get('void-button')).toBeDefined();
  });
});
