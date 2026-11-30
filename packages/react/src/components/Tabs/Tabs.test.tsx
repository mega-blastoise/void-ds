import { beforeAll, describe, expect, test } from 'bun:test';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { radixPolyfills } from '../../../test/polyfills';
import { expectNoAxeViolations } from '../../../test/axe';
import { Segmented, SegmentedItem, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from '.';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../Accordion';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage } from '../Breadcrumb';
import { getPageRange, Pagination, PaginationLink } from '../Pagination';
import { Nav, NavLink } from '../Nav';
import { Progress, ProgressField } from '../Progress';
import { Alert } from '../Alert';
import { Avatar, AvatarGroup } from '../Avatar';
import { ScrollArea } from '../ScrollArea';
import { ThemeSwitcher, useVoidTheme, VoidThemeProvider } from '../Theme';
import { Toast, ToastProvider, useToast } from '../Toast';
import { Button } from '../Button';

beforeAll(radixPolyfills);

describe('T4', () => {
  test('Tabs: roles, arrow keys, counts, list variant', async () => {
    const { container } = render(
      <Tabs defaultValue="overview">
        <TabsList variant="pills" aria-label="Deck"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="matchups">Matchups <TabsCount>12</TabsCount></TabsTrigger></TabsList>
        <TabsContent value="overview">Win rate 58%</TabsContent><TabsContent value="matchups">vs Lost Box</TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole('tablist').dataset.variant).toBe('pills');
    screen.getByRole('tab', { name: 'Overview' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Matchups/ }).dataset.state).toBe('active');
    expect(screen.getByRole('tabpanel').textContent).toBe('vs Lost Box');
    await expectNoAxeViolations(container);
  });

  test('Accordion toggles; triggers sit in headings', async () => {
    render(<Accordion type="single" collapsible variant="enclosed"><AccordionItem value="a"><AccordionTrigger>Can I bring a proxy?</AccordionTrigger><AccordionContent>Only judge-issued.</AccordionContent></AccordionItem></Accordion>);
    const trigger = screen.getByRole('button', { name: 'Can I bring a proxy?' });
    expect(trigger.closest('h3')).not.toBeNull();
    await userEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Only judge-issued.').closest('.void-accordion__content')!.getAttribute('data-state')).toBe('open');
  });

  test('Breadcrumb, Pagination, Nav semantics', async () => {
    const { container } = render(
      <>
        <Breadcrumb separator="slash"><BreadcrumbItem><BreadcrumbLink href="/">Decks</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Gardevoir ex</BreadcrumbPage></BreadcrumbItem></Breadcrumb>
        <Pagination variant="underline"><PaginationLink href="?p=1">1</PaginationLink><PaginationLink href="?p=2" current>2</PaginationLink></Pagination>
        <Nav aria-label="Primary"><NavLink href="/decks" active>Decks</NavLink><NavLink href="/cards">Cards</NavLink></Nav>
      </>,
    );
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' }).querySelector('ol')).not.toBeNull();
    expect(screen.getByText('Gardevoir ex').getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: '2' }).getAttribute('aria-current')).toBe('page');
    expect(within(screen.getByRole('navigation', { name: 'Primary' })).getByRole('link', { name: 'Decks' }).hasAttribute('data-active')).toBe(true);
    expect(getPageRange(6, 12)).toEqual([1, 'ellipsis', 5, 6, 7, 'ellipsis', 12]);
    expect(getPageRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
    await expectNoAxeViolations(container);
  });

  test('Progress, Alert, Avatar, ScrollArea', async () => {
    const { container } = render(
      <>
        <ProgressField label="Syncing" value={35} hint="67 of 191" />
        <Progress aria-label="Loading" value={null} />
        <Alert tone="danger" title="Illegal list">5 copies of Iono.</Alert>
        <AvatarGroup><Avatar fallback="AB" tone="info" status statusLabel="Online" /><Avatar fallback="+4" overflow /></AvatarGroup>
        <ScrollArea style={{ height: 80 }}><p>Long list</p></ScrollArea>
      </>,
    );
    expect(screen.getByRole('progressbar', { name: 'Syncing' }).getAttribute('aria-valuenow')).toBe('35');
    expect(screen.getByRole('progressbar', { name: 'Loading' }).dataset.state).toBe('indeterminate');
    expect(screen.getByText('35%').className).toBe('void-progress-field__value');
    expect(container.querySelector('.void-alert[data-tone="danger"] > svg.void-icon')).not.toBeNull();
    expect(screen.getByRole('img', { name: 'Online' }).className).toBe('void-avatar__status');
    expect(container.querySelector('.void-scroll-area__viewport')).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  test('VoidThemeProvider + ThemeSwitcher set attributes on <html> and persist', async () => {
    localStorage.clear();
    function Probe() { const t = useVoidTheme(); return <output>{t.brand}/{t.mode}</output>; }
    render(<VoidThemeProvider defaultBrand="signal" defaultMode="light"><ThemeSwitcher /><ThemeSwitcher control="brand" /><Probe /></VoidThemeProvider>);
    expect(document.documentElement.getAttribute('data-void-mode')).toBe('light');
    await userEvent.click(screen.getByRole('radio', { name: /Dark/ }));
    await userEvent.click(screen.getByRole('radio', { name: 'Neon' }));
    expect(document.documentElement.getAttribute('data-void-mode')).toBe('dark');
    expect(document.documentElement.getAttribute('data-void-brand')).toBe('neon');
    expect(JSON.parse(localStorage.getItem('void-ds-theme')!)).toEqual({ brand: 'neon', mode: 'dark' });
    await userEvent.click(screen.getByRole('radio', { name: 'System' }));
    expect(document.documentElement.hasAttribute('data-void-mode')).toBe(false);
    expect(screen.getByRole('status').textContent).toBe('neon/system');
  });

  test('Segmented keeps a value (no deselect)', async () => {
    let v = 'week';
    render(<Segmented aria-label="Range" value="week" onValueChange={(x: string) => (v = x)}><SegmentedItem value="day">Day</SegmentedItem><SegmentedItem value="week">Week</SegmentedItem></Segmented>);
    await userEvent.click(screen.getByRole('radio', { name: 'Week' }));
    expect(v).toBe('week');
    await userEvent.click(screen.getByRole('radio', { name: 'Day' }));
    expect(v).toBe('day');
  });

  test('Toast: useToast pushes a toast with tone icon and actions', async () => {
    function Pusher() { const toast = useToast(); return <Button onClick={() => toast({ tone: 'success', title: 'Deck saved', description: 'Version 14' })}>Save</Button>; }
    render(<ToastProvider><Pusher /></ToastProvider>);
    await act(() => userEvent.click(screen.getByRole('button', { name: 'Save' })));
    const title = await screen.findByText('Deck saved');
    const toast = title.closest('.void-toast')!;
    expect(toast.getAttribute('data-tone')).toBe('success');
    expect(toast.querySelector(':scope > svg.void-icon')).not.toBeNull();
    expect(document.querySelector('.void-toast-viewport')).not.toBeNull();
    void Toast;
  });
});
