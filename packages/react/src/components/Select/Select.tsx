'use client';
import { Select as RadixSelect } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { CheckIcon, SelectorIcon } from '../../icons';
import { cx } from '../../lib/cx';
import { useScopeAttrs } from '../../lib/theme-scope';
import { useFieldControl } from '../Field';

/** Radix Select.Root (value, defaultValue, onValueChange, open, disabled, required, name…). */
export const Select = RadixSelect.Root;
export const SelectGroup = RadixSelect.Group;

export interface SelectTriggerProps extends ComponentPropsWithRef<typeof RadixSelect.Trigger> {
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
}
/** The input-styled trigger with an up/down selector icon. Renders Select.Value for you. */
export function SelectTrigger({ placeholder, size, className, children, ...props }: SelectTriggerProps) {
  const control = useFieldControl(props);
  return (
    <RadixSelect.Trigger className={cx('void-input void-select-trigger', className)} data-size={size === 'md' ? undefined : size} {...control}>
      {children ?? <RadixSelect.Value placeholder={placeholder} />}
      <RadixSelect.Icon asChild>
        <SelectorIcon />
      </RadixSelect.Icon>
    </RadixSelect.Trigger>
  );
}
export const SelectValue = RadixSelect.Value;

export interface SelectContentProps extends ComponentPropsWithRef<typeof RadixSelect.Content> {}
/** Portalled list on the overlay surface; follows the nearest ThemeScope. */
export function SelectContent({ className, children, position = 'popper', sideOffset = 4, ...props }: SelectContentProps) {
  const scope = useScopeAttrs();
  return (
    <RadixSelect.Portal>
      <RadixSelect.Content className={cx('void-select-content', className)} position={position} sideOffset={sideOffset} {...scope} {...props}>
        <RadixSelect.Viewport>{children}</RadixSelect.Viewport>
      </RadixSelect.Content>
    </RadixSelect.Portal>
  );
}

export function SelectItem({ className, children, ...props }: ComponentPropsWithRef<typeof RadixSelect.Item>) {
  return (
    <RadixSelect.Item className={cx('void-select-item', className)} {...props}>
      <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
      <RadixSelect.ItemIndicator asChild>
        <CheckIcon className="void-item-indicator" />
      </RadixSelect.ItemIndicator>
    </RadixSelect.Item>
  );
}
export function SelectLabel({ className, ...props }: ComponentPropsWithRef<typeof RadixSelect.Label>) {
  return <RadixSelect.Label className={cx('void-menu__label', className)} {...props} />;
}
export function SelectSeparator({ className, ...props }: ComponentPropsWithRef<typeof RadixSelect.Separator>) {
  return <RadixSelect.Separator className={cx('void-separator', className)} {...props} />;
}
