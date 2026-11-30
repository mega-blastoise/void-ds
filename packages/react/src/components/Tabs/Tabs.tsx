'use client';
import { Tabs as RadixTabs, ToggleGroup as RadixToggleGroup } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../lib/cx';

export const Tabs = RadixTabs.Root;
export interface TabsListProps extends ComponentPropsWithRef<typeof RadixTabs.List> {
  /** line (underline, default) · pills · enclosed (segmented look). */
  variant?: 'line' | 'pills' | 'enclosed';
}
export function TabsList({ variant, className, ...props }: TabsListProps) {
  return <RadixTabs.List className={cx('void-tabs__list', className)} data-variant={variant === 'line' ? undefined : variant} {...props} />;
}
export function TabsTrigger({ className, ...props }: ComponentPropsWithRef<typeof RadixTabs.Trigger>) {
  return <RadixTabs.Trigger className={cx('void-tabs__trigger', className)} {...props} />;
}
export function TabsContent({ className, ...props }: ComponentPropsWithRef<typeof RadixTabs.Content>) {
  return <RadixTabs.Content className={cx('void-tabs__content', className)} {...props} />;
}
/** Count pill inside a TabsTrigger. */
export function TabsCount({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span className={cx('void-tabs__count', className)} {...props} />;
}

// ── Segmented control (Radix ToggleGroup, single) — the ThemeSwitcher look.
export type SegmentedProps = Omit<ComponentPropsWithRef<typeof RadixToggleGroup.Root>, 'type'> & { value?: string; defaultValue?: string; onValueChange?: (v: string) => void };
export function Segmented({ className, onValueChange, ...props }: SegmentedProps) {
  return (
    <RadixToggleGroup.Root
      type="single"
      className={cx('void-segmented', className)}
      // a segmented control always has a value: ignore deselection
      onValueChange={(v: string) => v && onValueChange?.(v)}
      {...(props as object)}
    />
  );
}
export function SegmentedItem({ className, ...props }: ComponentPropsWithRef<typeof RadixToggleGroup.Item>) {
  return <RadixToggleGroup.Item className={cx('void-segmented__item', className)} {...props} />;
}
