'use client';
import { Progress as RadixProgress } from 'radix-ui';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import type { Tone } from '../../lib/types';

export interface ProgressProps extends ComponentPropsWithRef<typeof RadixProgress.Root> {
  tone?: Tone;
  size?: 'sm' | 'md' | 'lg';
}
/** Radix Progress. value={null} → indeterminate. */
export function Progress({ tone, size, value, max = 100, className, ...props }: ProgressProps) {
  const pct = value == null ? null : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <RadixProgress.Root className={cx('void-progress', className)} value={value} max={max} data-tone={tone} data-size={size === 'md' ? undefined : size} {...props}>
      {/* The fill offset is geometry, not styling: the one dynamic inline style. */}
      <RadixProgress.Indicator className="void-progress__indicator" style={pct == null ? undefined : { transform: `translateX(-${100 - pct}%)` }} />
    </RadixProgress.Root>
  );
}

export interface ProgressFieldProps extends ProgressProps {
  label: ReactNode;
  /** Right-aligned value text, e.g. "35%" or "60 / 60". Defaults to the percentage. */
  valueText?: ReactNode;
  hint?: ReactNode;
}
/** Progress with a label row and an optional hint. */
export function ProgressField({ label, valueText, hint, value, max = 100, className, ...props }: ProgressFieldProps) {
  const pct = value == null ? null : Math.round((value / max) * 100);
  return (
    <div className={cx('void-progress-field', className)}>
      <div className="void-progress-field__meta">
        <span>{label}</span>
        {(valueText ?? pct) != null && <span className="void-progress-field__value">{valueText ?? `${pct}%`}</span>}
      </div>
      <Progress value={value} max={max} aria-label={typeof label === 'string' ? label : undefined} {...props} />
      {hint && <span className="void-progress-field__hint">{hint}</span>}
    </div>
  );
}
