import type { ComponentPropsWithRef, CSSProperties } from 'react';
import { cx } from '../../lib/cx';

export interface SkeletonProps extends ComponentPropsWithRef<'span'> {
  /** text: one line of the current font · rect: a block (media, chart) · circle: an avatar. */
  shape?: 'text' | 'rect' | 'circle';
  /** Width (CSS length), e.g. "12rem" or "60%". Sets --void-skeleton-width. */
  width?: string;
  /** Height (CSS length) for rect. Sets --void-skeleton-height. */
  height?: string;
  /**
   * With children: true shows the skeleton in the children's shape (they are
   * kept for size but hidden); false renders the children as they are.
   */
  loading?: boolean;
}

/**
 * A placeholder shaped like the content that is loading. Decorative: mark the
 * loading region aria-busy and give it a label; the skeleton itself is hidden
 * from assistive tech.
 */
export function Skeleton({ shape, width, height, loading = true, className, style, children, ...props }: SkeletonProps) {
  if (!loading) return <>{children}</>;
  const vars = { ...(width ? { '--void-skeleton-width': width } : {}), ...(height ? { '--void-skeleton-height': height } : {}), ...style } as CSSProperties;
  return (
    <span
      className={cx('void-skeleton', className)}
      data-shape={children ? undefined : shape ?? 'text'}
      data-wrap={children ? '' : undefined}
      aria-hidden="true"
      style={vars}
      {...props}
    >
      {children}
    </span>
  );
}

export interface SkeletonTextProps extends ComponentPropsWithRef<'span'> {
  /** Number of lines; the last is shorter. Default 3. */
  lines?: number;
}
/** A paragraph of skeleton lines. */
export function SkeletonText({ lines = 3, className, ...props }: SkeletonTextProps) {
  return (
    <span className={cx('void-skeleton-text', className)} aria-hidden="true" {...props}>
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} />)}
    </span>
  );
}
