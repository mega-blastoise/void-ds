import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx, flag } from '../../lib/cx';

export interface UnstyledButtonProps extends ComponentPropsWithRef<'button'> {
  /** circle: round focus ring, for avatar triggers. */
  shape?: 'default' | 'circle';
  /** Full-width (a whole row or card as the trigger). */
  block?: boolean;
  asChild?: boolean;
}

/**
 * A real `<button>` with no look of its own: for custom triggers such as an
 * avatar that opens a menu. Keeps the focus ring, pointer, disabled state and
 * `type="button"` that a hand-rolled button loses.
 */
export function UnstyledButton({ shape, block, asChild, className, type, ...props }: UnstyledButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      className={cx('void-unstyled-button', className)}
      data-shape={shape === 'default' ? undefined : shape}
      data-block={flag(block)}
      {...(asChild ? {} : { type: type ?? 'button' })}
      {...props}
    />
  );
}
