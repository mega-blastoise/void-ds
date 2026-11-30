'use client';
import { AlertDialog as RadixAlertDialog, Dialog as RadixDialog } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { XIcon } from '../../icons';
import { cx } from '../../lib/cx';
import { useScopeAttrs } from '../../lib/theme-scope';
import type { Tone } from '../../lib/types';
import { Button } from '../Button';

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

export interface DialogContentProps extends ComponentPropsWithRef<typeof RadixDialog.Content> {
  size?: 'sm' | 'md' | 'lg';
  /** Show the top-right close button (default true). */
  closeButton?: boolean;
  closeLabel?: string;
}
/** Overlay (blurred scrim that also centres) + content on the overlay surface. Follows the nearest ThemeScope. */
export function DialogContent({ size, closeButton = true, closeLabel = 'Close', className, children, ...props }: DialogContentProps) {
  const scope = useScopeAttrs();
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="void-dialog-overlay" {...scope}>
        <RadixDialog.Content className={cx('void-dialog', className)} data-size={size === 'md' ? undefined : size} {...props}>
          {children}
          {closeButton && (
            <RadixDialog.Close asChild>
              <Button className="void-dialog__close" variant="ghost" tone="neutral" size="sm" iconOnly aria-label={closeLabel}>
                <XIcon />
              </Button>
            </RadixDialog.Close>
          )}
        </RadixDialog.Content>
      </RadixDialog.Overlay>
    </RadixDialog.Portal>
  );
}

const part = (cls: string, name: string) => {
  function Part({ className, ...props }: ComponentPropsWithRef<'div'>) {
    return <div className={cx(cls, className)} {...props} />;
  }
  Part.displayName = name;
  return Part;
};
/** Optional icon + heading (title, description). */
export const DialogHeader = part('void-dialog__header', 'DialogHeader');
export const DialogHeading = part('void-dialog__heading', 'DialogHeading');
export const DialogBody = part('void-dialog__body', 'DialogBody');

export interface DialogIconProps extends ComponentPropsWithRef<'span'> { tone?: Tone }
/** Tone-tinted circle for confirmations (Tailwind modal). */
export function DialogIcon({ tone, className, ...props }: DialogIconProps) {
  return <span aria-hidden="true" className={cx('void-dialog__icon', className)} data-tone={tone} {...props} />;
}
export interface DialogFooterProps extends ComponentPropsWithRef<'div'> {
  /** `bar`: muted footer strip with a hairline above. */
  variant?: 'default' | 'bar';
}
export function DialogFooter({ variant, className, ...props }: DialogFooterProps) {
  return <div className={cx('void-dialog__footer', className)} data-variant={variant === 'default' ? undefined : variant} {...props} />;
}
export function DialogTitle({ className, ...props }: ComponentPropsWithRef<typeof RadixDialog.Title>) {
  return <RadixDialog.Title className={cx('void-dialog__title', className)} {...props} />;
}
export function DialogDescription({ className, ...props }: ComponentPropsWithRef<typeof RadixDialog.Description>) {
  return <RadixDialog.Description className={cx('void-dialog__description', className)} {...props} />;
}

// ── AlertDialog: same look, Radix AlertDialog semantics (no outside-click dismiss, explicit Cancel/Action).
export const AlertDialog = RadixAlertDialog.Root;
export const AlertDialogTrigger = RadixAlertDialog.Trigger;
export const AlertDialogCancel = RadixAlertDialog.Cancel;
export const AlertDialogAction = RadixAlertDialog.Action;
export interface AlertDialogContentProps extends ComponentPropsWithRef<typeof RadixAlertDialog.Content> {
  size?: 'sm' | 'md' | 'lg';
}
export function AlertDialogContent({ size = 'md', className, ...props }: AlertDialogContentProps) {
  const scope = useScopeAttrs();
  return (
    <RadixAlertDialog.Portal>
      <RadixAlertDialog.Overlay className="void-dialog-overlay" {...scope}>
        <RadixAlertDialog.Content className={cx('void-dialog', className)} data-size={size === 'md' ? undefined : size} {...props} />
      </RadixAlertDialog.Overlay>
    </RadixAlertDialog.Portal>
  );
}
export function AlertDialogTitle({ className, ...props }: ComponentPropsWithRef<typeof RadixAlertDialog.Title>) {
  return <RadixAlertDialog.Title className={cx('void-dialog__title', className)} {...props} />;
}
export function AlertDialogDescription({ className, ...props }: ComponentPropsWithRef<typeof RadixAlertDialog.Description>) {
  return <RadixAlertDialog.Description className={cx('void-dialog__description', className)} {...props} />;
}
