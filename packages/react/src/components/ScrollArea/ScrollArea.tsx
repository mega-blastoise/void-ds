'use client';
import { ScrollArea as RadixScrollArea } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

/** Radix ScrollArea: native scrolling, custom overlay scrollbars. Size it with className/style. */
export function ScrollArea({ className, children, ...props }: ComponentPropsWithRef<typeof RadixScrollArea.Root>) {
  return (
    <RadixScrollArea.Root className={cx('void-scroll-area', className)} {...props}>
      <RadixScrollArea.Viewport className="void-scroll-area__viewport">{children}</RadixScrollArea.Viewport>
      <RadixScrollArea.Scrollbar className="void-scroll-area__scrollbar" orientation="vertical">
        <RadixScrollArea.Thumb className="void-scroll-area__thumb" />
      </RadixScrollArea.Scrollbar>
      <RadixScrollArea.Corner />
    </RadixScrollArea.Root>
  );
}
