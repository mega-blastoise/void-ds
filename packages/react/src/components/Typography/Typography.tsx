import { Slot } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

type Level = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadingProps extends ComponentPropsWithRef<'h2'> {
  /** Document level → h1…h6. */
  level?: Level;
  /** Visual size, decoupled from level (defaults to the level). */
  size?: Level;
  asChild?: boolean;
}
export function Heading({ level = 2, size, asChild, className, ...props }: HeadingProps) {
  const Comp = asChild ? Slot.Root : (`h${level}` as const);
  return <Comp className={cx('void-heading', className)} data-size={size ?? level} {...props} />;
}

export interface TextProps extends ComponentPropsWithRef<'p'> {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  tone?: 'default' | 'strong' | 'muted' | 'subtle';
  /** Render as another element (span, div, label…) via asChild. */
  asChild?: boolean;
}
export function Text({ size, tone, asChild, className, ...props }: TextProps) {
  const Comp = asChild ? Slot.Root : 'p';
  return <Comp className={cx('void-text', className)} data-size={size === 'md' ? undefined : size} data-tone={tone === 'default' ? undefined : tone} {...props} />;
}

/** Small tracked caps above a heading ("Deck · Standard"). */
export function Eyebrow({ className, ...props }: ComponentPropsWithRef<'p'>) {
  return <p className={cx('void-eyebrow', className)} {...props} />;
}
export function Code({ className, ...props }: ComponentPropsWithRef<'code'>) {
  return <code className={cx('void-code', className)} {...props} />;
}
export function Pre({ className, ...props }: ComponentPropsWithRef<'pre'>) {
  return <pre className={cx('void-pre', className)} {...props} />;
}
export function Kbd({ className, ...props }: ComponentPropsWithRef<'kbd'>) {
  return <kbd className={cx('void-kbd', className)} {...props} />;
}
