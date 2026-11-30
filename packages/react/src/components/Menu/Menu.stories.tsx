import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Avatar, Button, ChevronDownIcon, SearchIcon, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuHeader, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, Kbd, Popover, PopoverContent, PopoverDescription, PopoverFooter, PopoverHeader, PopoverTitle, PopoverTrigger, Toast, ToastAction, ToastProvider, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, Checkbox, Choice, ChoiceLabel, Stack } from '@void-ds/react';

const meta = { title: 'T3 Overlays/Menu, Popover, Tooltip, Toast', component: DropdownMenuContent } satisfies Meta<typeof DropdownMenuContent>;
export default meta;
type Story = StoryObj<typeof meta>;

export const MenuOpen: Story = {
  render: () => (
    <div style={{ height: 340 }}>
      <DropdownMenu defaultOpen modal={false}>
        <DropdownMenuTrigger asChild><Button variant="secondary">Deck actions<ChevronDownIcon /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem shortcut="⌘R">Rename</DropdownMenuItem>
          <DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
          <DropdownMenuSub><DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>PTCGL text</DropdownMenuItem><DropdownMenuItem>Image</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub>
          <DropdownMenuItem disabled shortcut="⇧⌘P">Publish</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuGroup><DropdownMenuLabel inset>View</DropdownMenuLabel><DropdownMenuCheckboxItem checked>Show images</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem>Group by type</DropdownMenuCheckboxItem></DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="danger" shortcut="⌫">Delete deck</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
};
export const AccountMenu: Story = {
  render: () => (
    <div style={{ height: 240 }}>
      <DropdownMenu defaultOpen modal={false}>
        <DropdownMenuTrigger asChild><button style={{ all: 'unset' }} aria-label="Account"><Avatar size="sm" tone="accent" fallback="NG" /></button></DropdownMenuTrigger>
        <DropdownMenuContent align="start"><DropdownMenuHeader><b>Nick G.</b><span>Professor · 1234567</span></DropdownMenuHeader><DropdownMenuSeparator /><DropdownMenuItem shortcut="⌘,">Settings</DropdownMenuItem><DropdownMenuItem>Sign out</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
};
export const MenuKeyboard: Story = {
  render: () => <DropdownMenu><DropdownMenuTrigger asChild><Button>Open menu</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>First</DropdownMenuItem><DropdownMenuItem>Second</DropdownMenuItem></DropdownMenuContent></DropdownMenu>,
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole('button', { name: 'Open menu' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole('menu')).toBeVisible();
    await userEvent.keyboard('{ArrowDown}');
    await expect(body.getByRole('menuitem', { name: 'Second' })).toHaveFocus();
  },
};
export const PopoverOpen: Story = {
  render: () => (
    <div style={{ height: 300 }}>
      <Popover defaultOpen>
        <PopoverTrigger asChild><Button variant="secondary">Filters</Button></PopoverTrigger>
        <PopoverContent align="start" aria-label="Filter cards">
          <PopoverHeader><PopoverTitle>Filter cards</PopoverTitle><PopoverDescription>Applies to search and deck builder.</PopoverDescription></PopoverHeader>
          <Stack gap={3}><Choice><Checkbox defaultChecked /><ChoiceLabel>Standard legal</ChoiceLabel></Choice><Choice><Checkbox /><ChoiceLabel>Owned only</ChoiceLabel></Choice></Stack>
          <PopoverFooter><Button variant="ghost" tone="neutral" size="sm">Reset</Button><Button size="sm">Apply</Button></PopoverFooter>
        </PopoverContent>
      </Popover>
    </div>
  ),
};
export const TooltipOpen: Story = {
  render: () => (
    <TooltipProvider>
      <div style={{ padding: 48 }}>
        <Tooltip defaultOpen><TooltipTrigger asChild><Button variant="secondary" iconOnly aria-label="Search"><SearchIcon /></Button></TooltipTrigger><TooltipContent>Search cards <Kbd>⌘</Kbd><Kbd>K</Kbd></TooltipContent></Tooltip>
      </div>
    </TooltipProvider>
  ),
};
export const Toasts: Story = {
  render: () => (
    <ToastProvider duration={1e9}>
      <Toast open tone="success" title="Deck saved" description="Version 14 of “Gardevoir ex”." actions={<><ToastAction altText="Undo save">Undo</ToastAction><ToastAction altText="View history" tone="neutral">View history</ToastAction></>} />
      <Toast open tone="danger" title="Import failed" description="Line 14: unknown card “Iono (PAL)”." />
      <Toast open variant="inverted" title="Link copied" icon={null} />
    </ToastProvider>
  ),
};
