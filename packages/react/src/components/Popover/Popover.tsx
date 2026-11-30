'use client';
import { Popover as RadixPopover, Tooltip as RadixTooltip } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';
import { useScopeAttrs } from '../../lib/theme-scope';

export const Popover = RadixPopover.Root;
export const PopoverTrigger = RadixPopover.Trigger;
export const PopoverClose = RadixPopover.Close;
export const PopoverAnchor = RadixPopover.Anchor;

export interface PopoverContentProps extends ComponentPropsWithRef<typeof RadixPopover.Content> {
  /** Draw an arrow (off by default, as in Catalyst). */
  arrow?: boolean;
}
export function PopoverContent({ arrow, className, children, sideOffset = 8, ...props }: PopoverContentProps) {
  const scope = useScopeAttrs();
  return (
    <RadixPopover.Portal>
      <RadixPopover.Content className={cx('void-popover', className)} sideOffset={sideOffset} {...scope} {...props}>
        {children}
        {arrow && <RadixPopover.Arrow className="void-popover__arrow" width={12} height={6} />}
      </RadixPopover.Content>
    </RadixPopover.Portal>
  );
}
const part = (cls: string, name: string, tag: 'div' | 'p' = 'div') => {
  function Part({ className, ...props }: ComponentPropsWithRef<'div'>) {
    const Tag = tag;
    return <Tag className={cx(cls, className)} {...props} />;
  }
  Part.displayName = name;
  return Part;
};
export const PopoverHeader = part('void-popover__header', 'PopoverHeader');
export const PopoverTitle = part('void-popover__title', 'PopoverTitle', 'p');
export const PopoverDescription = part('void-popover__description', 'PopoverDescription', 'p');
export const PopoverFooter = part('void-popover__footer', 'PopoverFooter');

// ── Tooltip
/** Wrap the app (or a subtree) once; controls delay and skip-delay. */
export const TooltipProvider = RadixTooltip.Provider;
export const Tooltip = RadixTooltip.Root;
export const TooltipTrigger = RadixTooltip.Trigger;
export interface TooltipContentProps extends ComponentPropsWithRef<typeof RadixTooltip.Content> {
  arrow?: boolean;
}
/** Inverted label; optional Kbd shortcut inside. Arrow on by default. */
export function TooltipContent({ arrow = true, className, children, sideOffset = 6, ...props }: TooltipContentProps) {
  const scope = useScopeAttrs();
  return (
    <RadixTooltip.Portal>
      <RadixTooltip.Content className={cx('void-tooltip', className)} sideOffset={sideOffset} {...scope} {...props}>
        {children}
        {arrow && <RadixTooltip.Arrow className="void-tooltip__arrow" width={10} height={5} />}
      </RadixTooltip.Content>
    </RadixTooltip.Portal>
  );
}
