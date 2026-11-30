import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, ArrowLeftIcon, ArrowRightIcon, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, ButtonGroup, ChevronLeftIcon, ChevronRightIcon, FolderIcon, getPageRange, HomeIcon, Nav, NavHeading, NavLink, NavLinkCount, Pagination, PaginationEllipsis, PaginationLink, PaginationSummary, SearchIcon, Segmented, SegmentedItem, Stack, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger, UsersIcon } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T4 Navigation/Tabs, Accordion, Breadcrumb, Pagination, Nav', component: TabsList } satisfies Meta<typeof TabsList>;
export default meta;
type Story = StoryObj<typeof meta>;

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
export const Accordions: Story = {
  render: () => (
    <Row gap={48}>
      <Accordion type="single" collapsible defaultValue="a" style={{ width: 420 }}>
        <AccordionItem value="a"><AccordionTrigger>What counts as a brand?</AccordionTrigger><AccordionContent>A named set of sys-token overrides scoped to [data-void-brand].</AccordionContent></AccordionItem>
        <AccordionItem value="b"><AccordionTrigger {...forced.hover}>Closed · hover</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>
        <AccordionItem value="c" disabled><AccordionTrigger>Disabled</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>
      </Accordion>
      <Accordion type="multiple" variant="enclosed" defaultValue={['p']} style={{ width: 420 }}>
        <AccordionItem value="p"><AccordionTrigger>Can I bring a proxy?</AccordionTrigger><AccordionContent>Only with a judge-issued damaged-card proxy.</AccordionContent></AccordionItem>
        <AccordionItem value="t"><AccordionTrigger>How are ties broken?</AccordionTrigger><AccordionContent>Opponent win percentage.</AccordionContent></AccordionItem>
      </Accordion>
    </Row>
  ),
};
export const Breadcrumbs: Story = {
  render: () => (
    <Stack gap={4}>
      <Breadcrumb><BreadcrumbItem><BreadcrumbLink href="#">Decks</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbLink href="#" {...forced.hover}>Standard</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Gardevoir ex</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
      <Breadcrumb aria-label="Collapsed"><BreadcrumbItem><BreadcrumbLink href="#" aria-label="Home"><HomeIcon /></BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem><BreadcrumbItem><BreadcrumbLink href="#" title="Regional Championships 2026 · Top 64 lists"><span>Regional Championships 2026 · Top 64 lists</span></BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Round 3</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
      <Breadcrumb aria-label="Slash" separator="slash" size="sm"><BreadcrumbItem><BreadcrumbLink href="#">blog</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>the-cascade-is-the-api</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
      <Breadcrumb aria-label="Contained" variant="contained"><BreadcrumbItem><BreadcrumbLink href="#">Events</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Round 3 pairings</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
    </Stack>
  ),
};
export const Paginations: Story = {
  render: () => (
    <Stack gap={8} style={{ maxWidth: 760 }}>
      <Pagination justify="between" aria-label="Card footer">
        <PaginationSummary>Showing <b>11</b> to <b>20</b> of <b>97</b> results</PaginationSummary>
        <ButtonGroup>
          <Button variant="secondary" aria-label="Previous page"><ChevronLeftIcon /></Button>
          {getPageRange(2, 10).map((p, i) => (p === 'ellipsis' ? <PaginationEllipsis key={i} /> : <Button key={p} variant="secondary" aria-current={p === 2 ? 'page' : undefined}>{p}</Button>))}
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
export const Navs: Story = {
  render: () => (
    <Row gap={64}>
      <Nav aria-label="Primary"><NavLink href="#">Decks</NavLink><NavLink href="#" {...forced.hover}>Cards</NavLink><NavLink href="#" active>Meta</NavLink><NavLink href="#" {...forced.focus}>Events</NavLink></Nav>
      <Section title="Sidebar">
        <Nav orientation="vertical" aria-label="Sidebar" style={{ width: 240, paddingInlineStart: 12 }}>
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
