import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, ArrowLeftIcon, ArrowRightIcon, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, ButtonGroup, ChevronLeftIcon, ChevronRightIcon, FolderIcon, getPageRange, HomeIcon, Nav, NavHeading, NavLink, NavLinkCount, Pagination, PaginationEllipsis, PaginationLink, PaginationSummary, SearchIcon, Segmented, SegmentedItem, Stack, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger, UsersIcon } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T4 Navigation/Nav', component: Nav } satisfies Meta<typeof Nav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Navs: Story = {
  render: () => (
    <Row gap={64}>
      <Nav aria-label="Primary"><NavLink href="#">Decks</NavLink><NavLink href="#" {...forced.hover}>Cards</NavLink><NavLink href="#" active>Meta</NavLink><NavLink href="#" {...forced.focus}>Events</NavLink></Nav>
      <Section title="Sidebar">
        <Nav orientation="vertical" aria-label="Sidebar" style={{ width: 240, paddingInlineStart: 'var(--void-sys-space-3)' }}>
          <NavHeading>Library</NavHeading>
          <NavLink href="#" active><FolderIcon />Decks<NavLinkCount>24</NavLinkCount></NavLink>
          <NavLink href="#" {...forced.hover}><SearchIcon />Card search</NavLink>
          <NavHeading>Play</NavHeading>
          <NavLink href="#"><UsersIcon />Events</NavLink>
        </Nav>
      </Section>
    </Row>
  ),
};
