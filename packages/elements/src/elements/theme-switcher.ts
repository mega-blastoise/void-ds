import { define, ICONS, icon, VoidElement } from '../base';

type Option = { value: string; label: string; icon?: string };

/**
 * <void-theme-switcher control="mode"></void-theme-switcher>
 * <void-theme-switcher control="brand" brands="signal:Signal,neon:Neon,editorial:Editorial"></void-theme-switcher>
 * Segmented radio group that writes data-void-brand / data-void-mode on the target
 * (default <html>) and persists { brand, mode } under storage-key (default
 * "void-ds-theme", the @void-ds/tokens theme-script key). Fires `change`.
 */
export class VoidThemeSwitcher extends VoidElement {
  static override extraObserved = ['control', 'brands', 'system', 'target', 'storage-key'];
  #group?: HTMLDivElement;
  protected styled(): HTMLElement {
    return this.#group!;
  }
  get #target(): HTMLElement {
    const sel = this.getAttribute('target');
    return (sel ? document.querySelector<HTMLElement>(sel) : null) ?? document.documentElement;
  }
  get #key(): string | null {
    const k = this.getAttribute('storage-key');
    return k === '' ? null : (k ?? 'void-ds-theme');
  }
  #options(): Option[] {
    if (this.getAttribute('control') === 'brand') {
      return (this.getAttribute('brands') ?? 'signal:Signal,neon:Neon,editorial:Editorial').split(',').map((p) => {
        const [value, label] = p.split(':');
        return { value: value!.trim(), label: (label ?? value!).trim() };
      });
    }
    const opts: Option[] = [{ value: 'light', label: 'Light', icon: ICONS.sun }, { value: 'dark', label: 'Dark', icon: ICONS.moon }];
    if (this.getAttribute('system') !== 'false') opts.push({ value: 'system', label: 'System' });
    return opts;
  }
  #current(): string {
    const t = this.#target;
    if (this.getAttribute('control') === 'brand') return t.getAttribute('data-void-brand') ?? 'signal';
    return t.getAttribute('data-void-mode') ?? (this.getAttribute('system') !== 'false' ? 'system' : 'light');
  }
  protected override upgrade(): void {
    this.style.display = 'contents';
    const g = document.createElement('div');
    g.className = 'void-segmented';
    g.setAttribute('role', 'radiogroup');
    this.append(g);
    this.#group = g;
    g.addEventListener('click', (e) => {
      const item = (e.target as Element).closest<HTMLButtonElement>('.void-segmented__item');
      if (item) this.#choose(item.dataset.value!);
    });
    g.addEventListener('keydown', (e) => {
      const items = [...g.querySelectorAll<HTMLButtonElement>('.void-segmented__item')];
      const i = items.indexOf(document.activeElement as HTMLButtonElement);
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (i < 0 || d === undefined) return;
      e.preventDefault();
      const next = items[(i + d + items.length) % items.length]!;
      next.focus();
      this.#choose(next.dataset.value!);
    });
  }
  #choose(value: string): void {
    const t = this.#target;
    const brand = this.getAttribute('control') === 'brand';
    if (brand) t.setAttribute('data-void-brand', value);
    else if (value === 'system') t.removeAttribute('data-void-mode');
    else t.setAttribute('data-void-mode', value);
    const key = this.#key;
    if (key) {
      try {
        const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
        localStorage.setItem(key, JSON.stringify({ ...saved, [brand ? 'brand' : 'mode']: value }));
      } catch { /* private mode */ }
    }
    this.sync();
    this.emit('change', { [brand ? 'brand' : 'mode']: value });
  }
  protected override update(): void {
    const g = this.#group!;
    g.setAttribute('aria-label', this.getAttribute('aria-label') ?? (this.getAttribute('control') === 'brand' ? 'Brand' : 'Colour mode'));
    const opts = this.#options(), current = this.#current();
    if (g.children.length !== opts.length || [...g.children].some((c, i) => (c as HTMLElement).dataset.value !== opts[i]!.value)) {
      g.replaceChildren(
        ...opts.map((o) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'void-segmented__item';
          b.setAttribute('role', 'radio');
          b.dataset.value = o.value;
          if (o.icon) b.append(icon(o.icon));
          b.append(o.label);
          return b;
        }),
      );
    }
    for (const b of g.querySelectorAll<HTMLButtonElement>('.void-segmented__item')) {
      const on = b.dataset.value === current;
      b.setAttribute('aria-checked', String(on));
      b.setAttribute('data-state', on ? 'on' : 'off');
      b.tabIndex = on ? 0 : -1;
    }
  }
}
define('void-theme-switcher', VoidThemeSwitcher);
