'use client';
import { Avatar as RadixAvatar } from 'radix-ui';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx, flag } from '../../lib/cx';
import type { Tone } from '../../lib/types';

export interface AvatarProps extends ComponentPropsWithRef<typeof RadixAvatar.Root> {
  src?: string;
  alt?: string;
  /** Initials (or an icon) shown while the image loads or if it fails. */
  fallback?: ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  tone?: Tone;
  /** A "+4" overflow chip in a group. */
  overflow?: boolean;
  /** Presence dot (pass a tone, or true for success). */
  status?: boolean | Tone;
  statusLabel?: string;
}
export function Avatar({ src, alt = '', fallback, size, shape, tone, overflow, status, statusLabel, className, children, ...props }: AvatarProps) {
  return (
    <RadixAvatar.Root className={cx('void-avatar', className)} data-size={size === 'md' ? undefined : size} data-shape={shape === 'circle' ? undefined : shape} data-tone={tone} data-overflow={flag(overflow)} {...props}>
      {src && <RadixAvatar.Image className="void-avatar__image" src={src} alt={alt} />}
      {fallback != null && <RadixAvatar.Fallback delayMs={src ? 300 : 0}>{fallback}</RadixAvatar.Fallback>}
      {children}
      {status && <span role="img" aria-label={statusLabel ?? 'Online'} className="void-avatar__status" data-tone={typeof status === 'string' ? status : undefined} />}
    </RadixAvatar.Root>
  );
}
export function AvatarGroup({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('void-avatar-group', className)} {...props} />;
}
