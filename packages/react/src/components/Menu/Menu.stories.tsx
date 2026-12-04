import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Avatar, Button, ChevronDownIcon, SearchIcon, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuHeader, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, Kbd, Popover, PopoverContent, PopoverDescription, PopoverFooter, PopoverHeader, PopoverTitle, PopoverTrigger, Toast, ToastAction, ToastProvider, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, Checkbox, Choice, ChoiceLabel, Stack } from '@void-ds/react';

const meta = { title: 'T3 Overlays/DropdownMenu', component: DropdownMenuContent } satisfies Meta<typeof DropdownMenuContent>;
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
        {/* eslint-disable-next-line void/import-not-reimplement -- avatar trigger: Void has no unstyled button yet (gap) */}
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

/** Item highlighted (keyboard) and a submenu opened with → . */
export const ItemHighlightedAndSubmenu: Story = {
  render: () => (
    <div style={{ height: 260 }}>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild><Button variant="secondary">Deck actions</Button></DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem>Rename</DropdownMenuItem>
          <DropdownMenuSub><DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>PTCGL text</DropdownMenuItem><DropdownMenuItem>Image</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole('button', { name: 'Deck actions' }).focus();
    await userEvent.keyboard('{Enter}');
    const body = within(canvasElement.ownerDocument.body);
    await body.findByRole('menu');
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(body.getByRole('menuitem', { name: 'Export' })).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{ArrowRight}');
    await expect(await body.findByRole('menuitem', { name: 'PTCGL text' })).toBeVisible();
  },
};
