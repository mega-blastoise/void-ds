import { define, VoidElement, type ReflectMap } from '../base';

/** <void-separator orientation="vertical" variant="strong"> — decorative unless `semantic`. */
export class VoidSeparator extends VoidElement {
  static override reflect: ReflectMap = { variant: ['data-variant', 'default'] };
  static override extraObserved = ['orientation', 'semantic'];
  protected styled(): HTMLElement {
    return this;
  }
  protected override upgrade(): void {
    this.classList.add('void-separator');
  }
  protected override update(): void {
    const o = this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
    this.setAttribute('data-orientation', o);
    if (this.flag('semantic')) {
      this.setAttribute('role', 'separator');
      if (o === 'vertical') this.setAttribute('aria-orientation', 'vertical');
      else this.removeAttribute('aria-orientation');
    } else {
      this.setAttribute('role', 'none');
      this.removeAttribute('aria-orientation');
    }
  }
}
define('void-separator', VoidSeparator);
