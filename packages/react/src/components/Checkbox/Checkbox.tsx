'use client';
import { Checkbox as RadixCheckbox, RadioGroup as RadixRadioGroup } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';
import { useFieldControl } from '../Field';

export interface CheckboxProps extends ComponentPropsWithRef<typeof RadixCheckbox.Root> {
  invalid?: boolean;
}
/** Radix Checkbox (checked: boolean | "indeterminate"). */
export function Checkbox({ className, ...props }: CheckboxProps) {
  const control = useFieldControl(props);
  return (
    <RadixCheckbox.Root className={cx('void-checkbox', className)} {...control}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="void-icon">
        <path className="void-checkbox__check" d="M20 6 9 17l-5-5" />
        <path className="void-checkbox__dash" d="M5 12h14" />
      </svg>
    </RadixCheckbox.Root>
  );
}

export interface RadioGroupProps extends ComponentPropsWithRef<typeof RadixRadioGroup.Root> {}
export function RadioGroup({ className, ...props }: RadioGroupProps) {
  return <RadixRadioGroup.Root className={cx('void-radio-group', className)} {...props} />;
}
export interface RadioProps extends ComponentPropsWithRef<typeof RadixRadioGroup.Item> {
  invalid?: boolean;
}
/** One option of a RadioGroup. The white centre dot is drawn by CSS. */
export function Radio({ className, invalid, ...props }: RadioProps) {
  return <RadixRadioGroup.Item className={cx('void-radio', className)} aria-invalid={invalid || undefined} {...props} />;
}

export interface ChoiceProps extends ComponentPropsWithRef<'label'> {
  /** `card`: the whole label is a bordered, selectable card (Chakra checkbox-card). */
  variant?: 'default' | 'card';
}
/** A clickable label around a Checkbox / Radio / Switch plus its text. */
export function Choice({ variant, className, ...props }: ChoiceProps) {
  return <label className={cx('void-choice', className)} data-variant={variant === 'default' ? undefined : variant} {...props} />;
}
export function ChoiceText({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span className={cx('void-choice__text', className)} {...props} />;
}
export function ChoiceLabel({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span className={cx('void-choice__label', className)} {...props} />;
}
export function ChoiceDescription({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span className={cx('void-choice__description', className)} {...props} />;
}
