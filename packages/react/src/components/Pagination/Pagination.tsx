import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx, flag } from '../../lib/cx';

export interface PaginationProps extends ComponentPropsWithRef<'nav'> {
  /** default: loose ghost buttons · underline: numbers on a top rule (blogs). Use ButtonGroup inside for the joined card-footer look. */
  variant?: 'default' | 'underline';
  justify?: 'start' | 'between';
}
export function Pagination({ variant, justify, className, 'aria-label': label = 'Pagination', ...props }: PaginationProps) {
  return <nav aria-label={label} className={cx('void-pagination', className)} data-variant={variant === 'default' ? undefined : variant} data-justify={justify === 'start' ? undefined : justify} {...props} />;
}
/** "Showing 11 to 20 of 97 results" (wrap numbers in <b>). */
export function PaginationSummary({ className, ...props }: ComponentPropsWithRef<'p'>) {
  return <p className={cx('void-pagination__summary', className)} {...props} />;
}
export function PaginationEllipsis({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span aria-hidden="true" className={cx('void-pagination__ellipsis', className)} {...props}>…</span>;
}
export interface PaginationLinkProps extends ComponentPropsWithRef<'a'> {
  current?: boolean;
  /** Previous/next links stretch to the edges in the underline variant. */
  edge?: 'start' | 'end';
  disabled?: boolean;
  asChild?: boolean;
}
/** A page link for the underline variant (or any link-based pagination). */
export function PaginationLink({ current, edge, disabled, asChild, className, ...props }: PaginationLinkProps) {
  const Comp = asChild ? Slot.Root : 'a';
  return <Comp className={cx('void-pagination__link', className)} aria-current={current ? 'page' : undefined} aria-disabled={disabled || undefined} data-edge={edge} data-disabled={flag(disabled)} {...props} />;
}

/**
 * Page numbers with ellipses: getPageRange(6, 12) → [1, 'ellipsis', 5, 6, 7, 'ellipsis', 12].
 * Always shows first/last and `siblings` pages around the current one.
 */
export function getPageRange(current: number, total: number, siblings = 1): Array<number | 'ellipsis'> {
  const size = siblings * 2 + 5; // first, last, current, 2 ellipses
  if (total <= size) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(2, current - siblings), end = Math.min(total - 1, current + siblings);
  const range: Array<number | 'ellipsis'> = [1];
  if (start > 2) range.push('ellipsis');
  for (let p = start; p <= end; p++) range.push(p);
  if (end < total - 1) range.push('ellipsis');
  range.push(total);
  return range;
}
