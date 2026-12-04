import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

export interface AppShellProps extends ComponentPropsWithRef<'div'> {
  /** Sidebar side, or none. */
  sidebar?: 'start' | 'end' | 'none';
  /** screen: fills the viewport, sidebar sticky · auto: sized by content (embedded previews). */
  height?: 'screen' | 'auto';
}

/**
 * The page frame of an app: AppShellSidebar, an optional AppShellHeader and
 * AppShellMain. Below 40rem of its own width the sidebar stacks above main.
 * Render the providers (VoidThemeProvider, TooltipProvider, ToastProvider)
 * once, around it.
 */
export function AppShell({ sidebar, height, className, children, ...props }: AppShellProps) {
  return (
    <div className={cx('void-app-shell', className)} data-sidebar={sidebar === 'start' ? undefined : sidebar} data-height={height === 'screen' ? undefined : height} {...props}>
      <div className="void-app-shell__frame">{children}</div>
    </div>
  );
}

/** The navigation column: account menu, Nav, and AppShellSidebarFooter pinned to the bottom. Renders <aside>. */
export function AppShellSidebar({ className, ...props }: ComponentPropsWithRef<'aside'>) {
  return <aside className={cx('void-app-shell__sidebar', className)} {...props} />;
}
export function AppShellSidebarFooter({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('void-app-shell__sidebar-footer', className)} {...props} />;
}
/** The bar above main: page title, search, page actions. Renders <header>. */
export function AppShellHeader({ className, ...props }: ComponentPropsWithRef<'header'>) {
  return <header className={cx('void-app-shell__header', className)} {...props} />;
}
/** The page content. Renders <main id="main"> so a skip link can target it. */
export function AppShellMain({ className, id = 'main', tabIndex = -1, ...props }: ComponentPropsWithRef<'main'>) {
  return <main className={cx('void-app-shell__main', className)} id={id} tabIndex={tabIndex} {...props} />;
}
