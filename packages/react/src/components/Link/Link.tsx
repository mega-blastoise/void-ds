import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  /** `quiet` inherits the text colour and only underlines. */
  variant?: 'default' | 'quiet';
  /** Render a router link (e.g. <NextLink>) with link styling. */
  asChild?: boolean;
}

export function Link({ variant, asChild, className, ...props }: LinkProps) {
  const Comp = asChild ? Slot.Root : 'a';
  return <Comp className={cx('void-link', className)} data-variant={variant === 'default' ? undefined : variant} {...props} />;
}
