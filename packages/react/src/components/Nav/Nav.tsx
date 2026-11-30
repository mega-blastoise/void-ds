import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx, flag } from '../../lib/cx';

export interface NavProps extends ComponentPropsWithRef<'nav'> {
  orientation?: 'horizontal' | 'vertical';
}
/** A navbar (horizontal) or sidebar (vertical). For flyout menus use Radix NavigationMenu with NavLink inside. */
export function Nav({ orientation, className, ...props }: NavProps) {
  return <nav className={cx('void-nav', className)} data-orientation={orientation === 'horizontal' ? undefined : orientation} {...props} />;
}
export function NavHeading({ className, ...props }: ComponentPropsWithRef<'p'>) {
  return <p className={cx('void-nav__heading', className)} {...props} />;
}
export interface NavLinkProps extends ComponentPropsWithRef<'a'> {
  /** Current page: aria-current="page" + accent indicator. */
  active?: boolean;
  asChild?: boolean;
}
export function NavLink({ active, asChild, className, ...props }: NavLinkProps) {
  const Comp = asChild ? Slot.Root : 'a';
  return <Comp className={cx('void-navlink', className)} aria-current={active ? 'page' : undefined} data-active={flag(active)} {...props} />;
}
export function NavLinkCount({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span className={cx('void-navlink__count', className)} {...props} />;
}
