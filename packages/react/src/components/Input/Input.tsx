'use client';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';
import { useFieldControl } from '../Field';

type FieldSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  size?: FieldSize;
  /** Sets aria-invalid (danger border; ring only while focused). */
  invalid?: boolean;
}
export function Input({ size, className, ...props }: InputProps) {
  const control = useFieldControl(props);
  return <input className={cx('void-input', className)} data-size={size === 'md' ? undefined : size} {...control} />;
}

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  size?: FieldSize;
  invalid?: boolean;
}
export function Textarea({ size, className, ...props }: TextareaProps) {
  const control = useFieldControl(props);
  return <textarea className={cx('void-input', className)} data-size={size === 'md' ? undefined : size} {...control} />;
}

/** Wraps an Input with slots (icons, kbd hints) and addons ("https://"). */
export function InputGroup({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('void-input-group', className)} {...props} />;
}
export interface InputSlotProps extends ComponentPropsWithRef<'span'> {
  side?: 'start' | 'end';
}
/** Decorative overlay inside the input (icon, ⌘K). Not interactive. */
export function InputSlot({ side, className, ...props }: InputSlotProps) {
  return <span aria-hidden="true" className={cx('void-input-group__slot', className)} data-side={side === 'end' ? 'end' : undefined} {...props} />;
}
/** Attached text before or after the input ("https://", ".com"). */
export function InputAddon({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span className={cx('void-input-group__addon', className)} {...props} />;
}
