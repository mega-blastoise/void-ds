'use client';
import { Accordion as RadixAccordion } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { ChevronDownIcon } from '../../icons';
import { cx } from '../../lib/cx';

type RootProps = ComponentPropsWithRef<typeof RadixAccordion.Root>;
export type AccordionProps = RootProps & { variant?: 'line' | 'enclosed' };
/** Radix Accordion (type="single" | "multiple"). line = FAQ list; enclosed = separate raised items. */
export function Accordion({ variant, className, ...props }: AccordionProps) {
  return <RadixAccordion.Root className={cx('void-accordion', className)} data-variant={variant === 'line' ? undefined : variant} {...(props as RootProps)} />;
}
export function AccordionItem({ className, ...props }: ComponentPropsWithRef<typeof RadixAccordion.Item>) {
  return <RadixAccordion.Item className={cx('void-accordion__item', className)} {...props} />;
}
/** Header + trigger with a rotating chevron. */
export function AccordionTrigger({ className, children, ...props }: ComponentPropsWithRef<typeof RadixAccordion.Trigger>) {
  return (
    <RadixAccordion.Header asChild>
      <h3 className="void-accordion__header">
        <RadixAccordion.Trigger className={cx('void-accordion__trigger', className)} {...props}>
          {children}
          <ChevronDownIcon />
        </RadixAccordion.Trigger>
      </h3>
    </RadixAccordion.Header>
  );
}
export function AccordionContent({ className, ...props }: ComponentPropsWithRef<typeof RadixAccordion.Content>) {
  return <RadixAccordion.Content className={cx('void-accordion__content', className)} {...props} />;
}
