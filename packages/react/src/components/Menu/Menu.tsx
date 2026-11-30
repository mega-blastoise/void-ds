'use client';
import { DropdownMenu as RadixMenu } from 'radix-ui';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { CheckIcon, ChevronRightIcon } from '../../icons';
import { cx, flag } from '../../lib/cx';
import { useScopeAttrs } from '../../lib/theme-scope';

export const DropdownMenu = RadixMenu.Root;
export const DropdownMenuTrigger = RadixMenu.Trigger;
export const DropdownMenuGroup = RadixMenu.Group;
export const DropdownMenuSub = RadixMenu.Sub;
export const DropdownMenuRadioGroup = RadixMenu.RadioGroup;

export function DropdownMenuContent({ className, sideOffset = 6, ...props }: ComponentPropsWithRef<typeof RadixMenu.Content>) {
  const scope = useScopeAttrs();
  return (
    <RadixMenu.Portal>
      <RadixMenu.Content className={cx('void-menu', className)} sideOffset={sideOffset} {...scope} {...props} />
    </RadixMenu.Portal>
  );
}

export interface DropdownMenuItemProps extends ComponentPropsWithRef<typeof RadixMenu.Item> {
  variant?: 'default' | 'danger';
  /** Leading icon (subtle colour, comes up on highlight). */
  icon?: ReactNode;
  /** Trailing shortcut text, e.g. "⌘D". */
  shortcut?: string;
  /** Reserve the indicator gutter (align with checkbox/radio items). */
  inset?: boolean;
}
export function DropdownMenuItem({ variant, icon, shortcut, inset, className, children, ...props }: DropdownMenuItemProps) {
  return (
    <RadixMenu.Item className={cx('void-menu__item', className)} data-variant={variant === 'default' ? undefined : variant} data-inset={flag(inset)} {...props}>
      {icon}
      <span>{children}</span>
      {shortcut && <span className="void-menu__shortcut">{shortcut}</span>}
    </RadixMenu.Item>
  );
}
export function DropdownMenuCheckboxItem({ className, children, ...props }: ComponentPropsWithRef<typeof RadixMenu.CheckboxItem>) {
  return (
    <RadixMenu.CheckboxItem className={cx('void-menu__item', className)} {...props}>
      <RadixMenu.ItemIndicator asChild><CheckIcon className="void-item-indicator" /></RadixMenu.ItemIndicator>
      <span>{children}</span>
    </RadixMenu.CheckboxItem>
  );
}
export function DropdownMenuRadioItem({ className, children, ...props }: ComponentPropsWithRef<typeof RadixMenu.RadioItem>) {
  return (
    <RadixMenu.RadioItem className={cx('void-menu__item', className)} {...props}>
      <RadixMenu.ItemIndicator asChild><CheckIcon className="void-item-indicator" /></RadixMenu.ItemIndicator>
      <span>{children}</span>
    </RadixMenu.RadioItem>
  );
}
export interface DropdownMenuLabelProps extends ComponentPropsWithRef<typeof RadixMenu.Label> { inset?: boolean }
export function DropdownMenuLabel({ inset, className, ...props }: DropdownMenuLabelProps) {
  return <RadixMenu.Label className={cx('void-menu__label', className)} data-inset={flag(inset)} {...props} />;
}
export function DropdownMenuSeparator({ className, ...props }: ComponentPropsWithRef<typeof RadixMenu.Separator>) {
  return <RadixMenu.Separator className={cx('void-separator', className)} {...props} />;
}
/** Static header block (signed-in user, context). Not focusable. */
export function DropdownMenuHeader({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('void-menu__header', className)} {...props} />;
}
export interface DropdownMenuSubTriggerProps extends ComponentPropsWithRef<typeof RadixMenu.SubTrigger> { icon?: ReactNode }
export function DropdownMenuSubTrigger({ icon, className, children, ...props }: DropdownMenuSubTriggerProps) {
  return (
    <RadixMenu.SubTrigger className={cx('void-menu__item', className)} {...props}>
      {icon}
      <span>{children}</span>
      <ChevronRightIcon className="void-menu__sub-icon" />
    </RadixMenu.SubTrigger>
  );
}
export function DropdownMenuSubContent({ className, sideOffset = 4, ...props }: ComponentPropsWithRef<typeof RadixMenu.SubContent>) {
  const scope = useScopeAttrs();
  return (
    <RadixMenu.Portal>
      <RadixMenu.SubContent className={cx('void-menu', className)} sideOffset={sideOffset} {...scope} {...props} />
    </RadixMenu.Portal>
  );
}
