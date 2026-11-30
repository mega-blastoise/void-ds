import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

export interface SpinnerProps extends ComponentPropsWithRef<'span'> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Accessible label; omit with aria-hidden when a parent already announces busy state. */
  label?: string;
}

/** A quiet track with a moving arc. Inherits currentColor. */
export function Spinner({ size, label = 'Loading', className, ...props }: SpinnerProps) {
  const hidden = props['aria-hidden'] === true || props['aria-hidden'] === 'true';
  return (
    <span
      role={hidden ? undefined : 'status'}
      aria-label={hidden ? undefined : label}
      className={cx('void-spinner', className)}
      data-size={size === 'md' ? undefined : size}
      {...props}
    />
  );
}
