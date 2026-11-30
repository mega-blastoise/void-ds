import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';

export type IconProps = ComponentPropsWithRef<'svg'>;

/** 24×24 stroke icons used inside Void components. Decorative by default (aria-hidden). */
function icon(name: string, paths: ReactNode) {
  function Icon({ className, ...props }: IconProps) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={cx('void-icon', className)} {...props}>
        {paths}
      </svg>
    );
  }
  Icon.displayName = `${name}Icon`;
  return Icon;
}

export const CheckIcon = icon('Check', <path d="M20 6 9 17l-5-5" />);
export const MinusIcon = icon('Minus', <path d="M5 12h14" />);
export const PlusIcon = icon('Plus', <path d="M12 5v14M5 12h14" />);
export const XIcon = icon('X', <path d="M18 6 6 18M6 6l12 12" />);
export const ChevronDownIcon = icon('ChevronDown', <path d="m6 9 6 6 6-6" />);
export const ChevronRightIcon = icon('ChevronRight', <path d="m9 18 6-6-6-6" />);
export const ChevronLeftIcon = icon('ChevronLeft', <path d="m15 18-6-6 6-6" />);
export const SelectorIcon = icon('Selector', <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />);
export const ArrowLeftIcon = icon('ArrowLeft', <path d="M19 12H5M11 19l-7-7 7-7" />);
export const ArrowRightIcon = icon('ArrowRight', <path d="M5 12h14M13 5l7 7-7 7" />);
export const MoreIcon = icon('More', <><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></>);
export const InfoIcon = icon('Info', <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>);
export const AlertIcon = icon('Alert', <><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>);
export const CheckCircleIcon = icon('CheckCircle', <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>);
export const XCircleIcon = icon('XCircle', <><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" /></>);
export const SunIcon = icon('Sun', <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>);
export const MoonIcon = icon('Moon', <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />);
export const HomeIcon = icon('Home', <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h5v-6h4v6h5V9.5" /></>);

/** Status icon per tone, used by Alert and Toast when no icon is passed. */
export const toneIcon = { info: InfoIcon, success: CheckCircleIcon, warning: AlertIcon, danger: XCircleIcon } as const;
