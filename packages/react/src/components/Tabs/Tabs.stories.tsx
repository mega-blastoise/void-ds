import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, ArrowLeftIcon, ArrowRightIcon, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, ButtonGroup, ChevronLeftIcon, ChevronRightIcon, FolderIcon, getPageRange, HomeIcon, Nav, NavHeading, NavLink, NavLinkCount, Pagination, PaginationEllipsis, PaginationLink, PaginationSummary, SearchIcon, Segmented, SegmentedItem, Stack, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger, UsersIcon } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T4 Navigation/Tabs', component: TabsList } satisfies Meta<typeof TabsList>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Line (active, hover, focus, disabled, counts), pills, enclosed, and the Segmented control (items on and off). */
export const TabVariants: Story = {
  render: () => (
    <Stack gap={8}>
      <Tabs defaultValue="overview">
        <TabsList aria-label="Line"><TabsTrigger value="overview"><FolderIcon />Overview</TabsTrigger><TabsTrigger value="matchups" {...forced.hover}><UsersIcon />Matchups<TabsCount>12</TabsCount></TabsTrigger><TabsTrigger value="history" {...forced.focus}>History<TabsCount>48</TabsCount></TabsTrigger><TabsTrigger value="replays" disabled>Replays</TabsTrigger></TabsList>
        <TabsContent value="overview">Win rate 58% across 42 logged games.</TabsContent>
      </Tabs>
      <Row gap={48}>
        <Tabs defaultValue="all"><TabsList variant="pills" aria-label="Pills"><TabsTrigger value="all">All decks</TabsTrigger><TabsTrigger value="std" {...forced.hover}>Standard</TabsTrigger><TabsTrigger value="exp">Expanded</TabsTrigger></TabsList></Tabs>
        <Tabs defaultValue="week"><TabsList variant="enclosed" aria-label="Enclosed"><TabsTrigger value="day">Day</TabsTrigger><TabsTrigger value="week">Week</TabsTrigger><TabsTrigger value="month" {...forced.hover}>Month</TabsTrigger></TabsList></Tabs>
        <Segmented aria-label="Segmented" defaultValue="b"><SegmentedItem value="a">Light</SegmentedItem><SegmentedItem value="b">Dark</SegmentedItem><SegmentedItem value="c">System</SegmentedItem></Segmented>
      </Row>
    </Stack>
  ),
};
