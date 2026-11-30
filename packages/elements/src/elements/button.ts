import { define, VoidElement, type ReflectMap } from '../base';

/**
 * <void-button variant="secondary" size="sm">Duplicate</void-button>
 * Upgrades into a native <button class="void-button"> (keyboard, focus and form
 * submission stay native). The host is display: contents.
 * Attributes: variant, tone, size, shape, icon-only, loading, disabled, type, name, value, aria-*.
 */
export class VoidButton extends VoidElement {
  static override reflect: ReflectMap = {
    variant: ['data-variant', 'solid'],
    tone: ['data-tone', ''],
    size: ['data-size', 'md'],
    shape: ['data-shape', ''],
    'icon-only': ['data-icon-only', null],
    loading: ['data-loading', null],
  };
  static override extraObserved = ['disabled', 'type', 'name', 'value', 'aria-label', 'aria-describedby', 'aria-pressed', 'aria-expanded'];
  #button?: HTMLButtonElement;

  /** The native button inside. */
  get button(): HTMLButtonElement {
    return this.#button!;
  }
  protected styled(): HTMLElement {
    return this.#button!;
  }

  protected override upgrade(): void {
    this.style.display = 'contents';
    const b = document.createElement('button');
    b.className = 'void-button';
    b.type = 'button';
    this.prepend(b);
    this.#button = b;
    // Move content into the button (now and whenever children arrive later).
    this.watchChildren(() => {
      const stray = [...this.childNodes].filter((n) => n !== b);
      if (!stray.length) return;
      const label = b.querySelector(':scope > .void-spinner + span');
      (label ?? b).append(...stray);
    });
    b.addEventListener('click', (e) => {
      if (this.flag('loading')) e.preventDefault(), e.stopImmediatePropagation();
    });
  }

  protected override update(): void {
    const b = this.#button!;
    b.type = (this.getAttribute('type') as 'button' | 'submit' | 'reset' | null) ?? 'button';
    b.disabled = this.flag('disabled');
    for (const a of ['name', 'value', 'aria-label', 'aria-describedby', 'aria-pressed', 'aria-expanded']) {
      const v = this.getAttribute(a);
      if (v === null) b.removeAttribute(a);
      else b.setAttribute(a, v);
    }
    const loading = this.flag('loading');
    const spinner = b.querySelector(':scope > .void-spinner');
    if (loading && !spinner) {
      const label = document.createElement('span');
      label.append(...b.childNodes);
      const s = document.createElement('span');
      s.className = 'void-spinner';
      s.setAttribute('aria-hidden', 'true');
      b.append(s, label);
      b.setAttribute('aria-busy', 'true');
    } else if (!loading && spinner) {
      const label = spinner.nextElementSibling;
      spinner.remove();
      if (label) label.replaceWith(...label.childNodes);
      b.removeAttribute('aria-busy');
    }
  }
}
define('void-button', VoidButton);
