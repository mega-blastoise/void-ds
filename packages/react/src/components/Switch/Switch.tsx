'use client';
import { Switch as RadixSwitch } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';
import { useFieldControl } from '../Field';

export interface SwitchProps extends ComponentPropsWithRef<typeof RadixSwitch.Root> {
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
}
/** An immediate on/off setting. */
export function Switch({ size, className, ...props }: SwitchProps) {
  const control = useFieldControl(props);
  return (
    <RadixSwitch.Root className={cx('void-switch', className)} data-size={size === 'md' ? undefined : size} {...control}>
      <RadixSwitch.Thumb className="void-switch__thumb" />
    </RadixSwitch.Root>
  );
}
