import { VisuallyHidden as RadixVisuallyHidden } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

/** Content for screen readers only. */
export function VisuallyHidden({ className, ...props }: ComponentPropsWithRef<typeof RadixVisuallyHidden.Root>) {
  return <RadixVisuallyHidden.Root className={cx('void-visually-hidden', className)} {...props} />;
}
