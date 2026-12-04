import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

export interface EmptyStateProps extends ComponentPropsWithRef<'div'> {
  /** plain · dashed (an outlined area, e.g. where items will be dropped) · surface (a raised card). */
  variant?: 'plain' | 'dashed' | 'surface';
  /** sm: inside a table or panel · md · lg: a whole page. */
  size?: 'sm' | 'md' | 'lg';
}

/** "Nothing here yet": an icon, a title, one sentence and the next step. */
export function EmptyState({ variant, size, className, ...props }: EmptyStateProps) {
  return <div className={cx('void-empty-state', className)} data-variant={variant === 'plain' ? undefined : variant} data-size={size === 'md' ? undefined : size} {...props} />;
}

/** The icon, in a soft circle. Decorative: it is hidden from assistive tech. */
export function EmptyStateIcon({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('void-empty-state__icon', className)} aria-hidden="true" {...props} />;
}

export interface EmptyStateTitleProps extends ComponentPropsWithRef<'h3'> {
  /** Heading level for the document outline (the look doesn't change). Default 3. */
  level?: 2 | 3 | 4;
  asChild?: boolean;
}
export function EmptyStateTitle({ level = 3, asChild, className, ...props }: EmptyStateTitleProps) {
  const Comp = asChild ? Slot.Root : (`h${level}` as const);
  return <Comp className={cx('void-empty-state__title', className)} {...props} />;
}

export function EmptyStateDescription({ className, ...props }: ComponentPropsWithRef<'p'>) {
  return <p className={cx('void-empty-state__description', className)} {...props} />;
}

/** One primary action, and at most one secondary. */
export function EmptyStateActions({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('void-empty-state__actions', className)} {...props} />;
}
