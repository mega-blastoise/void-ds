import { define, VoidElement, type ReflectMap } from '../base';

/** <void-progress value="35" max="100" tone="success" size="sm" aria-label="Syncing"> — omit value for indeterminate. */
export class VoidProgress extends VoidElement {
  static override reflect: ReflectMap = { tone: ['data-tone', ''], size: ['data-size', 'md'] };
  static override extraObserved = ['value', 'max'];
  #indicator?: HTMLDivElement;
  protected styled(): HTMLElement {
    return this;
  }
  protected override upgrade(): void {
    this.classList.add('void-progress');
    this.setAttribute('role', 'progressbar');
    this.#indicator = document.createElement('div');
    this.#indicator.className = 'void-progress__indicator';
    this.append(this.#indicator);
  }
  get value(): number | null {
    const v = this.getAttribute('value');
    return v === null || v === '' ? null : Number(v);
  }
  protected override update(): void {
    const max = Number(this.getAttribute('max') ?? 100) || 100;
    const value = this.value;
    const state = value == null ? 'indeterminate' : value >= max ? 'complete' : 'loading';
    for (const node of [this, this.#indicator!]) {
      node.setAttribute('data-state', state);
      node.setAttribute('data-max', String(max));
      if (value == null) node.removeAttribute('data-value');
      else node.setAttribute('data-value', String(value));
    }
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', String(max));
    if (value == null) this.removeAttribute('aria-valuenow');
    else this.setAttribute('aria-valuenow', String(value));
    this.#indicator!.style.transform = value == null ? '' : `translateX(-${100 - Math.min(100, Math.max(0, (value / max) * 100))}%)`;
  }
}
define('void-progress', VoidProgress);
