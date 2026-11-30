import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

export interface ProseProps extends ComponentPropsWithRef<'div'> {
  size?: 'sm' | 'md' | 'lg';
  /** Render as <article> (or any element) via asChild. */
  asChild?: boolean;
}

/** Styles raw long-form markup (Markdown/CMS output) by element; reading rhythm comes from --void-sys-prose-*. */
export function Prose({ size, asChild, className, ...props }: ProseProps) {
  const Comp = asChild ? Slot.Root : 'div';
  return <Comp className={cx('void-prose', className)} data-size={size === 'md' ? undefined : size} {...props} />;
}
