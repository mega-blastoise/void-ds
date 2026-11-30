import { Separator as RadixSeparator, Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

type Gap = 1 | 2 | 3 | 4 | 6 | 8;

export interface StackProps extends ComponentPropsWithRef<'div'> {
  direction?: 'column' | 'row';
  gap?: Gap;
  asChild?: boolean;
}
export function Stack({ direction, gap, asChild, className, ...props }: StackProps) {
  const Comp = asChild ? Slot.Root : 'div';
  return <Comp className={cx('void-stack', className)} data-direction={direction === 'column' ? undefined : direction} data-gap={gap === 4 ? undefined : gap} {...props} />;
}

export interface GridProps extends ComponentPropsWithRef<'div'> {
  /** A column count (sets --void-grid-cols) or "auto" (fill with --void-grid-min columns). */
  cols?: number | 'auto';
  gap?: Gap;
  asChild?: boolean;
}
export function Grid({ cols, gap, asChild, className, style, ...props }: GridProps) {
  const Comp = asChild ? Slot.Root : 'div';
  return (
    <Comp
      className={cx('void-grid', className)}
      data-cols={cols === 'auto' ? 'auto' : undefined}
      data-gap={gap === 4 ? undefined : gap}
      style={typeof cols === 'number' && cols !== 3 ? { ['--void-grid-cols' as string]: cols, ...style } : style}
      {...props}
    />
  );
}

export interface ContainerProps extends ComponentPropsWithRef<'div'> {
  /** sm 42rem (reading) · default 72rem · lg 88rem · full. */
  size?: 'sm' | 'md' | 'lg' | 'full';
  asChild?: boolean;
}
export function Container({ size, asChild, className, ...props }: ContainerProps) {
  const Comp = asChild ? Slot.Root : 'div';
  return <Comp className={cx('void-container', className)} data-size={size === 'md' ? undefined : size} {...props} />;
}

export interface SeparatorProps extends ComponentPropsWithRef<typeof RadixSeparator.Root> {
  variant?: 'default' | 'strong';
}
/** Radix Separator: decorative by default; pass decorative={false} for a semantic separator. */
export function Separator({ variant, className, decorative = true, ...props }: SeparatorProps) {
  return <RadixSeparator.Root decorative={decorative} className={cx('void-separator', className)} data-variant={variant === 'default' ? undefined : variant} {...props} />;
}

/** A horizontal rule with a centred label ("or continue with"). */
export function SeparatorLabel({ className, role = 'separator', ...props }: ComponentPropsWithRef<'div'>) {
  return <div role={role} className={cx('void-separator-label', className)} {...props} />;
}
