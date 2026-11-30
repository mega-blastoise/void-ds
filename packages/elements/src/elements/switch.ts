import { define, VoidElement, type ReflectMap } from '../base';

/**
 * <void-switch name="images" checked aria-label="Show images"></void-switch>
 * A native <button role="switch"> inside; form-associated (submits `value`, default "on", when checked).
 * Fires a bubbling `change` event with detail { checked }.
 */
export class VoidSwitch extends VoidElement {
  static formAssociated = true;
  static override reflect: ReflectMap = { size: ['data-size', 'md'] };
  static override extraObserved = ['checked', 'disabled', 'value', 'aria-label', 'aria-labelledby', 'aria-describedby'];
  #button?: HTMLButtonElement;
  #thumb?: HTMLSpanElement;
  #internals?: ElementInternals;

  constructor() {
    super();
    if ('attachInternals' in this) this.#internals = this.attachInternals();
  }
  get checked(): boolean {
    return this.flag('checked');
  }
  set checked(v: boolean) {
    this.toggleAttribute('checked', v);
  }
  get button(): HTMLButtonElement {
    return this.#button!;
  }
  protected styled(): HTMLElement {
    return this.#button!;
  }
  protected override upgrade(): void {
    this.style.display = 'contents';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'void-switch';
    b.setAttribute('role', 'switch');
    const t = document.createElement('span');
    t.className = 'void-switch__thumb';
    b.append(t);
    this.append(b);
    b.addEventListener('click', () => {
      if (b.disabled) return;
      this.checked = !this.checked;
      this.emit('change', { checked: this.checked });
    });
    this.#button = b;
    this.#thumb = t;
  }
  protected override update(): void {
    const b = this.#button!, on = this.checked, state = on ? 'checked' : 'unchecked';
    b.setAttribute('aria-checked', String(on));
    b.setAttribute('data-state', state);
    this.#thumb!.setAttribute('data-state', state);
    b.value = this.getAttribute('value') ?? 'on';
    b.disabled = this.flag('disabled');
    if (b.disabled) b.setAttribute('data-disabled', '');
    else b.removeAttribute('data-disabled');
    for (const a of ['aria-label', 'aria-labelledby', 'aria-describedby']) {
      const v = this.getAttribute(a);
      if (v === null) b.removeAttribute(a);
      else b.setAttribute(a, v);
    }
    this.#internals?.setFormValue?.(on ? b.value : null);
  }
  formResetCallback(): void {
    this.checked = this.hasAttribute('data-default-checked');
  }
}
define('void-switch', VoidSwitch);
