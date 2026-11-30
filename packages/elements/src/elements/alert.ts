import { define, ICONS, icon, VoidElement, type ReflectMap } from '../base';

/**
 * <void-alert tone="danger"><div class="void-alert__title">…</div><div class="void-alert__body">…</div></void-alert>
 * Adds the tone's status icon unless `no-icon` is set or an icon is already the first child.
 */
export class VoidAlert extends VoidElement {
  static override reflect: ReflectMap = { tone: ['data-tone', ''], variant: ['data-variant', 'soft'] };
  static override extraObserved = ['no-icon'];
  protected styled(): HTMLElement {
    return this;
  }
  protected override upgrade(): void {
    this.classList.add('void-alert');
  }
  protected override update(): void {
    const first = this.firstElementChild;
    const auto = first?.hasAttribute('data-void-auto-icon') ? first : null;
    const tone = this.getAttribute('tone') as keyof typeof ICONS | null;
    const wanted = !this.flag('no-icon') && !(first?.classList.contains('void-icon') && !auto);
    if (auto) auto.remove();
    if (wanted) {
      const svg = icon(tone && tone in ICONS && tone !== 'sun' && tone !== 'moon' ? ICONS[tone] : ICONS.info);
      svg.setAttribute('data-void-auto-icon', '');
      this.prepend(svg);
    }
  }
}
define('void-alert', VoidAlert);
