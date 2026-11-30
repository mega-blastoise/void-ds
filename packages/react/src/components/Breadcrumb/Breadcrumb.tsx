import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { MoreIcon } from '../../icons';
import { cx } from '../../lib/cx';

export interface BreadcrumbProps extends ComponentPropsWithRef<'nav'> {
  separator?: 'chevron' | 'slash';
  size?: 'sm' | 'md';
  variant?: 'default' | 'contained';
}
/** nav > ol. Separators are CSS-drawn, so screen readers hear only the trail. */
export function Breadcrumb({ separator, size, variant, className, children, 'aria-label': label = 'Breadcrumb', ...props }: BreadcrumbProps) {
  return (
    <nav aria-label={label} className={cx('void-breadcrumb', className)} data-separator={separator === 'chevron' ? undefined : separator} data-size={size === 'md' ? undefined : size} data-variant={variant === 'default' ? undefined : variant} {...props}>
      <ol>{children}</ol>
    </nav>
  );
}
export function BreadcrumbItem({ className, ...props }: ComponentPropsWithRef<'li'>) {
  return <li className={cx('void-breadcrumb__item', className)} {...props} />;
}
export interface BreadcrumbLinkProps extends ComponentPropsWithRef<'a'> { asChild?: boolean }
/** Long labels truncate; pass title with the full text. */
export function BreadcrumbLink({ asChild, className, ...props }: BreadcrumbLinkProps) {
  const Comp = asChild ? Slot.Root : 'a';
  return <Comp className={cx('void-breadcrumb__link', className)} {...props} />;
}
/** The current page (aria-current="page"). */
export function BreadcrumbPage({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span aria-current="page" className={cx('void-breadcrumb__page', className)} {...props} />;
}
/** Collapsed middle levels; use as a DropdownMenuTrigger (asChild) to reveal them. */
export function BreadcrumbEllipsis({ className, 'aria-label': label = 'Show more levels', ...props }: ComponentPropsWithRef<'button'>) {
  return (
    <button type="button" aria-label={label} className={cx('void-breadcrumb__ellipsis', className)} {...props}>
      <MoreIcon />
    </button>
  );
}
