import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, ArrowLeftIcon, ArrowRightIcon, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, ButtonGroup, ChevronLeftIcon, ChevronRightIcon, FolderIcon, getPageRange, HomeIcon, Nav, NavHeading, NavLink, NavLinkCount, Pagination, PaginationEllipsis, PaginationLink, PaginationSummary, SearchIcon, Segmented, SegmentedItem, Stack, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger, UsersIcon } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T4 Navigation/Breadcrumb', component: Breadcrumb } satisfies Meta<typeof Breadcrumb>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Default with hover and focus items and the current page; collapsed (ellipsis) with a truncated long item; slash; contained. */
export const Breadcrumbs: Story = {
  render: () => (
    <Stack gap={4}>
      <Breadcrumb><BreadcrumbItem><BreadcrumbLink href="#">Decks</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbLink href="#" {...forced.hover}>Standard</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbLink href="#" {...forced.focus}>Lists</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Gardevoir ex</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
      <Breadcrumb aria-label="Collapsed"><BreadcrumbItem><BreadcrumbLink href="#" aria-label="Home"><HomeIcon /></BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem><BreadcrumbItem><BreadcrumbLink href="#" title="Regional Championships 2026 · Top 64 lists"><span>Regional Championships 2026 · Top 64 lists</span></BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Round 3</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
      <Breadcrumb aria-label="Slash" separator="slash" size="sm"><BreadcrumbItem><BreadcrumbLink href="#">blog</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>the-cascade-is-the-api</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
      <Breadcrumb aria-label="Contained" variant="contained"><BreadcrumbItem><BreadcrumbLink href="#">Events</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Round 3 pairings</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
    </Stack>
  ),
};
