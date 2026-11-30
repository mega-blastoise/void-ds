import { define, nextId, VoidElement, type ReflectMap } from '../base';

/**
 * <void-tabs value="overview" variant="pills">
 *   <void-tab value="overview">Overview</void-tab>
 *   <void-tab value="matchups">Matchups</void-tab>
 *   <void-tab-panel value="overview">…</void-tab-panel>
 *   <void-tab-panel value="matchups">…</void-tab-panel>
 * </void-tabs>
 * WAI-ARIA Tabs (automatic activation): ← → Home End. Fires `change` with detail { value }.
 */
export class VoidTabs extends VoidElement {
  static override reflect: ReflectMap = {};
  static override extraObserved = ['value', 'variant', 'orientation'];
  #list?: HTMLDivElement;
  protected styled(): HTMLElement {
    return this;
  }
  get value(): string {
    return this.getAttribute('value') ?? this.tabs[0]?.value ?? '';
  }
  set value(v: string) {
    this.setAttribute('value', v);
  }
  get tabs(): VoidTab[] {
    return [...this.querySelectorAll<VoidTab>('void-tab')].filter((t) => t.closest('void-tabs') === this);
  }
  get panels(): VoidTabPanel[] {
    return [...this.querySelectorAll<VoidTabPanel>('void-tab-panel')].filter((p) => p.closest('void-tabs') === this);
  }
  protected override upgrade(): void {
    this.style.display = 'block';
    const list = document.createElement('div');
    list.className = 'void-tabs__list';
    list.setAttribute('role', 'tablist');
    this.prepend(list);
    this.#list = list;
    // Tabs written as direct children (now or later) move into the tablist.
    this.watchChildren(() => {
      const loose = [...this.children].filter((c): c is VoidTab => c.localName === 'void-tab');
      if (loose.length) list.append(...loose);
    });
    list.addEventListener('click', (e) => {
      const tab = (e.target as Element).closest<VoidTab>('void-tab');
      if (tab && !tab.disabled) this.#select(tab);
    });
    list.addEventListener('keydown', (e) => {
      const enabled = this.tabs.filter((t) => !t.disabled);
      const i = enabled.indexOf(document.activeElement as VoidTab);
      if (i < 0) return;
      const vertical = this.getAttribute('orientation') === 'vertical';
      const next = { [vertical ? 'ArrowDown' : 'ArrowRight']: i + 1, [vertical ? 'ArrowUp' : 'ArrowLeft']: i - 1, Home: 0, End: enabled.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      const tab = enabled[(next + enabled.length) % enabled.length]!;
      tab.focus();
      this.#select(tab);
    });
  }
  #select(tab: VoidTab): void {
    if (tab.value === this.value) return;
    this.value = tab.value;
    this.emit('change', { value: tab.value });
  }
  protected override update(): void {
    const variant = this.getAttribute('variant');
    if (variant && variant !== 'line') this.#list!.setAttribute('data-variant', variant);
    else this.#list!.removeAttribute('data-variant');
    const orientation = this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
    this.#list!.setAttribute('aria-orientation', orientation);
    const value = this.value;
    const panels = this.panels;
    for (const tab of this.tabs) {
      const active = tab.value === value;
      const panel = panels.find((p) => p.value === tab.value);
      tab.id ||= nextId('void-tab');
      if (panel) {
        panel.id ||= nextId('void-tabpanel');
        tab.setAttribute('aria-controls', panel.id);
        panel.setAttribute('aria-labelledby', tab.id);
        panel.setAttribute('data-state', active ? 'active' : 'inactive');
        panel.hidden = !active;
      }
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('data-state', active ? 'active' : 'inactive');
      tab.setAttribute('data-orientation', orientation);
      tab.tabIndex = active ? 0 : -1;
    }
  }
}

/** A tab trigger inside <void-tabs>. Attributes: value, disabled. */
export class VoidTab extends VoidElement {
  static override extraObserved = ['disabled'];
  protected styled(): HTMLElement {
    return this;
  }
  get value(): string {
    return this.getAttribute('value') ?? '';
  }
  get disabled(): boolean {
    return this.flag('disabled');
  }
  protected override upgrade(): void {
    this.classList.add('void-tabs__trigger');
    this.setAttribute('role', 'tab');
  }
  protected override update(): void {
    if (this.disabled) this.setAttribute('data-disabled', ''), this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('data-disabled'), this.removeAttribute('aria-disabled');
  }
}

/** A tab panel inside <void-tabs>. Attribute: value. */
export class VoidTabPanel extends VoidElement {
  protected styled(): HTMLElement {
    return this;
  }
  get value(): string {
    return this.getAttribute('value') ?? '';
  }
  protected override upgrade(): void {
    this.classList.add('void-tabs__content');
    this.setAttribute('role', 'tabpanel');
    this.tabIndex = 0;
  }
}
define('void-tab', VoidTab);
define('void-tab-panel', VoidTabPanel);
define('void-tabs', VoidTabs);
