'use client';
import { Toast as RadixToast } from 'radix-ui';
import { createContext, use, useCallback, useMemo, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import { XIcon, toneIcon } from '../../icons';
import { cx } from '../../lib/cx';
import { useScopeAttrs } from '../../lib/theme-scope';
import type { Tone } from '../../lib/types';
import { Button } from '../Button';

export interface ToastProps extends Omit<ComponentPropsWithRef<typeof RadixToast.Root>, 'title'> {
  tone?: Tone;
  variant?: 'default' | 'inverted';
  title?: ReactNode;
  description?: ReactNode;
  /** Leading visual. Defaults to the tone's status icon; pass null for none. */
  icon?: ReactNode | null;
  /** Plain-button actions (see ToastAction). */
  actions?: ReactNode;
  closeLabel?: string;
}
/** One toast (Radix Toast.Root): overlay card, tone only in the icon. Render inside ToastProvider. */
export function Toast({ tone, variant, title, description, icon, actions, closeLabel = 'Dismiss', className, children, ...props }: ToastProps) {
  const Icon = tone && tone !== 'neutral' && tone !== 'accent' ? toneIcon[tone] : undefined;
  const lead = icon === undefined ? (Icon ? <Icon /> : null) : icon;
  return (
    <RadixToast.Root className={cx('void-toast', className)} data-tone={tone} data-variant={variant === 'default' ? undefined : variant} {...props}>
      {lead}
      {title && <RadixToast.Title className="void-toast__title">{title}</RadixToast.Title>}
      {description && <RadixToast.Description className="void-toast__description">{description}</RadixToast.Description>}
      {actions && <div className="void-toast__actions">{actions}</div>}
      {children}
      <RadixToast.Close asChild>
        <Button className="void-toast__close" variant="ghost" tone="neutral" size="xs" iconOnly aria-label={closeLabel}><XIcon /></Button>
      </RadixToast.Close>
    </RadixToast.Root>
  );
}
export interface ToastActionProps extends ComponentPropsWithRef<typeof RadixToast.Action> { tone?: Tone }
/** A plain text-button action. altText describes it for screen readers when the toast is announced. */
export function ToastAction({ tone, children, ...props }: ToastActionProps) {
  return <RadixToast.Action asChild {...props}><Button variant="plain" tone={tone}>{children}</Button></RadixToast.Action>;
}
export function ToastViewport({ className, ...props }: ComponentPropsWithRef<typeof RadixToast.Viewport>) {
  const scope = useScopeAttrs();
  return <RadixToast.Viewport className={cx('void-toast-viewport', className)} {...scope} {...props} />;
}

// ── Imperative API: const toast = useToast(); toast({ tone: 'success', title: 'Deck saved' })
type ToastInput = Omit<ToastProps, 'open' | 'onOpenChange' | 'ref'>;
type Queued = { toastId: number; open: boolean; props: ToastInput };
const ToastContext = createContext<((t: ToastInput) => number) | null>(null);

export interface ToastProviderProps extends ComponentPropsWithRef<typeof RadixToast.Provider> {
  /** Render a viewport automatically (default true). */
  viewport?: boolean;
}
/** Radix Toast.Provider + viewport + a queue behind useToast(). */
export function ToastProvider({ viewport = true, children, ...props }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Queued[]>([]);
  const push = useCallback((t: ToastInput) => {
    const toastId = Date.now() + Math.random();
    setToasts((q) => [...q, { toastId, open: true, props: t }]);
    return toastId;
  }, []);
  const api = useMemo(() => push, [push]);
  return (
    <RadixToast.Provider {...props}>
      <ToastContext value={api}>
        {children}
        {toasts.map(({ toastId, open, props: t }) => (
          <Toast key={toastId} {...t} open={open} onOpenChange={(o) => !o && setToasts((q) => q.filter((x) => x.toastId !== toastId))} />
        ))}
        {viewport && <ToastViewport />}
      </ToastContext>
    </RadixToast.Provider>
  );
}
export function useToast(): (t: ToastInput) => number {
  const ctx = use(ToastContext);
  if (!ctx) throw new Error('useToast() must be used inside <ToastProvider>');
  return ctx;
}
