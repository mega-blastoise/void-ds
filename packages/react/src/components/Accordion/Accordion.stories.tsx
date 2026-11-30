import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, ArrowLeftIcon, ArrowRightIcon, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, ButtonGroup, ChevronLeftIcon, ChevronRightIcon, FolderIcon, getPageRange, HomeIcon, Nav, NavHeading, NavLink, NavLinkCount, Pagination, PaginationEllipsis, PaginationLink, PaginationSummary, SearchIcon, Segmented, SegmentedItem, Stack, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger, UsersIcon } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T4 Navigation/Accordion', component: Accordion, args: { type: 'single' } } satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Line: open item, closed · hover, closed · focus, disabled. Enclosed: multiple open. */
export const Accordions: Story = {
  render: () => (
    <Row gap={48}>
      <Accordion type="single" collapsible defaultValue="a" style={{ width: 420 }}>
        <AccordionItem value="a"><AccordionTrigger>What counts as a brand?</AccordionTrigger><AccordionContent>A named set of sys-token overrides scoped to [data-void-brand].</AccordionContent></AccordionItem>
        <AccordionItem value="b"><AccordionTrigger {...forced.hover}>Closed · hover</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>
        <AccordionItem value="f"><AccordionTrigger {...forced.focus}>Closed · focus</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>
        <AccordionItem value="c" disabled><AccordionTrigger>Disabled</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>
      </Accordion>
      <Accordion type="multiple" variant="enclosed" defaultValue={['p']} style={{ width: 420 }}>
        <AccordionItem value="p"><AccordionTrigger>Can I bring a proxy?</AccordionTrigger><AccordionContent>Only with a judge-issued damaged-card proxy.</AccordionContent></AccordionItem>
        <AccordionItem value="t"><AccordionTrigger>How are ties broken?</AccordionTrigger><AccordionContent>Opponent win percentage.</AccordionContent></AccordionItem>
      </Accordion>
    </Row>
  ),
};
