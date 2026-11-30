import { define, VoidElement, type ReflectMap } from '../base';

/**
 * <void-card variant="elevated"> with plain-markup slots:
 * .void-card__media, .void-card__header (.void-card__title, .void-card__description), .void-card__body, .void-card__footer.
 */
export class VoidCard extends VoidElement {
  static override reflect: ReflectMap = { variant: ['data-variant', 'default'], size: ['data-size', 'md'], interactive: ['data-interactive', null] };
  protected styled(): HTMLElement {
    return this;
  }
  protected override upgrade(): void {
    this.classList.add('void-card');
  }
  protected override update(): void {
    // Interactive cards must be focusable; respect an author tabindex.
    if (this.flag('interactive') && !this.hasAttribute('tabindex')) this.tabIndex = 0;
  }
}
define('void-card', VoidCard);
