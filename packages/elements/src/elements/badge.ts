import { define, VoidElement, type ReflectMap } from '../base';

/** <void-badge tone="success">Legal</void-badge> — the host is the badge. */
export class VoidBadge extends VoidElement {
  static override reflect: ReflectMap = { variant: ['data-variant', 'surface'], tone: ['data-tone', ''], size: ['data-size', 'md'], shape: ['data-shape', ''] };
  protected styled(): HTMLElement {
    return this;
  }
  protected override upgrade(): void {
    this.classList.add('void-badge');
  }
}
define('void-badge', VoidBadge);
