// Shared base for Void light-DOM custom elements (SPEC §8.2).
//
// An element maps its own attributes to the data-* attributes of a "styled node"
// (itself, or a native element it upgrades into) so @void-ds/css styles it
// exactly as it styles @void-ds/react output. Defaults are omitted, matching
// React (variant="solid" emits no data-variant).

/** HTMLElement in browsers; a harmless stand-in on servers so imports never throw. */
const Base: typeof HTMLElement = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement;

/** attribute → [data attribute, default value to omit] (a `null` default means "flag"). */
export type ReflectMap = Record<string, readonly [string, string | null]>;

export abstract class VoidElement extends Base {
  static reflect: ReflectMap = {};
  static extraObserved: readonly string[] = [];
  static get observedAttributes(): string[] {
    return [...Object.keys(this.reflect), ...this.extraObserved];
  }

  /** The node that carries the .void-* class and data attributes. */
  protected abstract styled(): HTMLElement;
  /** One-time DOM upgrade (create inner nodes, move children). */
  protected upgrade(): void {}
  /** Extra state sync after attributes are reflected. */
  protected update(): void {}

  #upgraded = false;

  connectedCallback(): void {
    if (!this.#upgraded) {
      this.#upgraded = true;
      this.upgrade();
    }
    this.sync();
  }

  attributeChangedCallback(): void {
    if (this.#upgraded) this.sync();
  }

  protected sync(): void {
    const node = this.styled();
    const map = (this.constructor as typeof VoidElement).reflect;
    for (const [attr, [data, def]] of Object.entries(map)) {
      const v = this.getAttribute(attr);
      if (def === null) {
        // flag attribute
        if (v === null || v === 'false') node.removeAttribute(data);
        else node.setAttribute(data, '');
      } else if (v === null || v === def) node.removeAttribute(data);
      else node.setAttribute(data, v);
    }
    this.update();
  }

  /**
   * Children can arrive after connectedCallback (streaming HTML parser, frameworks
   * appending later). Wrapper elements call this to adopt them as they appear.
   */
  protected watchChildren(adopt: () => void): void {
    adopt();
    new MutationObserver(() => {
      adopt();
      this.sync();
    }).observe(this, { childList: true });
  }

  protected flag(name: string): boolean {
    const v = this.getAttribute(name);
    return v !== null && v !== 'false';
  }

  /** Emit a bubbling, composed event. */
  protected emit<T>(type: string, detail: T): void {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }
}

/** Register once, safely (double imports, SSR). */
export function define(tag: string, ctor: CustomElementConstructor): void {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, ctor);
}

let uid = 0;
export const nextId = (prefix: string): string => `${prefix}-${++uid}`;

/** Inline SVG icon markup matching @void-ds/react's icons. */
export function icon(paths: string): SVGSVGElement {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="void-icon">${paths}</svg>`;
  return t.content.firstElementChild as SVGSVGElement;
}
export const ICONS = {
  info: '<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path>',
  success: '<circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path>',
  warning: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path><path d="M12 9v4M12 17h.01"></path>',
  danger: '<circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6M9 9l6 6"></path>',
  sun: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"></path>',
} as const;
