import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, ArrowLeftIcon, ArrowRightIcon, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, ButtonGroup, ChevronLeftIcon, ChevronRightIcon, FolderIcon, getPageRange, HomeIcon, Nav, NavHeading, NavLink, NavLinkCount, Pagination, PaginationEllipsis, PaginationLink, PaginationSummary, SearchIcon, Segmented, SegmentedItem, Stack, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger, UsersIcon } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T4 Navigation/Pagination', component: Pagination } satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Card footer (current page filled, hover and focus forced), simple, underline (current, disabled edge). */
export const Paginations: Story = {
  render: () => (
    <Stack gap={8} style={{ maxWidth: 760 }}>
      <Pagination justify="between" aria-label="Card footer">
        <PaginationSummary>Showing <b>11</b> to <b>20</b> of <b>97</b> results</PaginationSummary>
        <ButtonGroup>
          <Button variant="secondary" aria-label="Previous page"><ChevronLeftIcon /></Button>
          {getPageRange(2, 10).map((p, i) => (p === 'ellipsis' ? <PaginationEllipsis key={i} /> : <Button key={p} variant="secondary" aria-current={p === 2 ? 'page' : undefined} {...(p === 3 ? forced.hover : p === 9 ? forced.focus : {})}>{p}</Button>))}
          <Button variant="secondary" aria-label="Next page"><ChevronRightIcon /></Button>
        </ButtonGroup>
      </Pagination>
      <Pagination justify="between" aria-label="Simple"><PaginationSummary>Page <b>2</b> of <b>10</b></PaginationSummary><Row><Button variant="secondary"><ArrowLeftIcon />Previous</Button><Button variant="secondary">Next<ArrowRightIcon /></Button></Row></Pagination>
      <Pagination variant="underline" aria-label="Underline">
        <PaginationLink href="#" edge="start" disabled><ArrowLeftIcon />Previous</PaginationLink>
        {getPageRange(1, 10).map((p, i) => (p === 'ellipsis' ? <PaginationEllipsis key={i} /> : <PaginationLink key={p} href="#" current={p === 1}>{p}</PaginationLink>))}
        <PaginationLink href="#" edge="end">Next<ArrowRightIcon /></PaginationLink>
      </Pagination>
    </Stack>
  ),
};
