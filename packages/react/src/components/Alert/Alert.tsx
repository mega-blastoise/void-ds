import type { ComponentPropsWithRef, ReactNode } from 'react';
import { InfoIcon, toneIcon } from '../../icons';
import { cx } from '../../lib/cx';
import type { Tone } from '../../lib/types';

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  tone?: Tone;
  /** soft (default) · surface (+ inset ring) · outline · bar (leading rule). */
  variant?: 'soft' | 'surface' | 'outline' | 'bar';
  title?: ReactNode;
  /** Leading icon; defaults to the tone's status icon. Pass null for none. */
  icon?: ReactNode | null;
  /** Soft/ghost Buttons in the same tone. */
  actions?: ReactNode;
}
/** A static callout. For live announcements, set role="alert" (urgent) or role="status". */
export function Alert({ tone, variant, title, icon, actions, className, children, ...props }: AlertProps) {
  const Icon = tone && tone !== 'neutral' && tone !== 'accent' ? toneIcon[tone] : InfoIcon;
  const lead = icon === undefined ? <Icon /> : icon;
  return (
    <div className={cx('void-alert', className)} data-tone={tone} data-variant={variant === 'soft' ? undefined : variant} {...props}>
      {lead}
      {title && <div className="void-alert__title">{title}</div>}
      {children && <div className="void-alert__body">{children}</div>}
      {actions && <div className="void-alert__actions">{actions}</div>}
    </div>
  );
}
