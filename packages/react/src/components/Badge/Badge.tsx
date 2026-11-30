import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';
import type { Tone } from '../../lib/types';

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /** `surface` (default): wash + inset ring. `dot`: neutral badge with a tone dot. */
  variant?: 'surface' | 'soft' | 'solid' | 'outline' | 'dot';
  tone?: Tone;
  size?: 'sm' | 'md' | 'lg';
  shape?: 'pill';
  asChild?: boolean;
}

export function Badge({ variant, tone, size, shape, asChild, className, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : 'span';
  return (
    <Comp
      className={cx('void-badge', className)}
      data-variant={variant === 'surface' ? undefined : variant}
      data-tone={tone}
      data-size={size === 'md' ? undefined : size}
      data-shape={shape}
      {...props}
    />
  );
}
