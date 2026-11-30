import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx, flag } from '../../lib/cx';

export interface CardProps extends ComponentPropsWithRef<'div'> {
  /** default: raised (hairline ring + xs shadow). */
  variant?: 'default' | 'outline' | 'subtle' | 'elevated';
  size?: 'sm' | 'md' | 'lg';
  /** Clickable card: hover shadow, brand lift, focus ring. Pair with asChild + <a>, or tabIndex. */
  interactive?: boolean;
  asChild?: boolean;
}

export function Card({ variant, size, interactive, asChild, className, ...props }: CardProps) {
  const Comp = asChild ? Slot.Root : 'div';
  return (
    <Comp
      className={cx('void-card', className)}
      data-variant={variant === 'default' ? undefined : variant}
      data-size={size === 'md' ? undefined : size}
      data-interactive={flag(interactive)}
      {...props}
    />
  );
}

const part = (cls: string) =>
  function CardPart({ className, ...props }: ComponentPropsWithRef<'div'>) {
    return <div className={cx(cls, className)} {...props} />;
  };

/** Full-bleed image or media at the top of the card. */
export const CardMedia = part('void-card__media');
/** Title + description (first child) and an optional action (second child). */
export const CardHeader = part('void-card__header');
export const CardBody = part('void-card__body');

export interface CardTitleProps extends ComponentPropsWithRef<'h3'> { asChild?: boolean }
export function CardTitle({ asChild, className, ...props }: CardTitleProps) {
  const Comp = asChild ? Slot.Root : 'h3';
  return <Comp className={cx('void-card__title', className)} {...props} />;
}
export function CardDescription({ className, ...props }: ComponentPropsWithRef<'p'>) {
  return <p className={cx('void-card__description', className)} {...props} />;
}
export interface CardFooterProps extends ComponentPropsWithRef<'div'> { align?: 'end' | 'between' }
export function CardFooter({ align, className, ...props }: CardFooterProps) {
  return <div className={cx('void-card__footer', className)} data-align={align === 'end' ? undefined : align} {...props} />;
}
