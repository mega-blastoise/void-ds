import { define, VoidElement, type ReflectMap } from '../base';

/** <void-spinner size="lg" label="Syncing"></void-spinner> — role="status" unless aria-hidden. */
export class VoidSpinner extends VoidElement {
  static override reflect: ReflectMap = { size: ['data-size', 'md'] };
  static override extraObserved = ['label', 'aria-hidden'];
  protected styled(): HTMLElement {
    return this;
  }
  protected override upgrade(): void {
    this.classList.add('void-spinner');
  }
  protected override update(): void {
    if (this.getAttribute('aria-hidden') === 'true') {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
    } else {
      this.setAttribute('role', 'status');
      this.setAttribute('aria-label', this.getAttribute('label') ?? 'Loading');
    }
  }
}
define('void-spinner', VoidSpinner);
