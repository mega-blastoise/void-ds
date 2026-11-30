import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx, flag } from '../../lib/cx';
import type { Tone } from '../../lib/types';
import { Spinner } from '../Spinner';

export type ButtonVariant = 'solid' | 'secondary' | 'soft' | 'outline' | 'ghost' | 'plain' | 'danger';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /** Visual treatment. `secondary` = raised neutral outline, `danger` = solid + danger tone. */
  variant?: ButtonVariant;
  tone?: Tone;
  size?: ButtonSize;
  shape?: 'pill';
  /** Square button for a single icon; requires `aria-label`. Prefer `<IconButton>`. */
  iconOnly?: boolean;
  /** Shows a spinner, keeps the width, sets aria-busy, and blocks clicks. */
  loading?: boolean;
  /** Render the child element (e.g. a link) with button styling. */
  asChild?: boolean;
}

export function Button({ variant, tone, size, shape, iconOnly, loading, asChild, className, children, type, onClick, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      className={cx('void-button', className)}
      data-variant={variant === 'solid' ? undefined : variant}
      data-tone={tone}
      data-size={size === 'md' ? undefined : size}
      data-shape={shape}
      data-icon-only={flag(iconOnly)}
      data-loading={flag(loading)}
      aria-busy={loading || undefined}
      {...(!asChild && { type: type ?? 'button' })}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...props}
    >
      {loading && !asChild ? (
        <>
          <Spinner aria-hidden="true" />
          <span>{children}</span>
        </>
      ) : (
        children
      )}
    </Comp>
  );
}

export interface IconButtonProps extends Omit<ButtonProps, 'iconOnly'> {
  /** Required: icon-only buttons have no visible label. */
  'aria-label': string;
}

/** A square, icon-only Button. */
export function IconButton(props: IconButtonProps) {
  return <Button iconOnly {...props} />;
}

export interface ButtonGroupProps extends ComponentPropsWithRef<'div'> {}

/** Attached buttons sharing edges (Tailwind "button group"). */
export function ButtonGroup({ className, role = 'group', ...props }: ButtonGroupProps) {
  return <div role={role} className={cx('void-button-group', className)} {...props} />;
}
