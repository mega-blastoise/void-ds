import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Avatar, Button, ChevronDownIcon, SearchIcon, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuHeader, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, Kbd, Popover, PopoverContent, PopoverDescription, PopoverFooter, PopoverHeader, PopoverTitle, PopoverTrigger, Toast, ToastAction, ToastProvider, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, Checkbox, Choice, ChoiceLabel, Stack } from '@void-ds/react';

const meta = { title: 'T3 Overlays/Popover & Tooltip', component: PopoverContent } satisfies Meta<typeof PopoverContent>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Open popover with header, fields and footer. */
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

/** Open tooltip with a keyboard shortcut (Kbd). */
export const TooltipOpen: Story = {
  render: () => (
    <TooltipProvider>
      <div style={{ padding: 'var(--void-sys-space-12)' }}>
        <Tooltip defaultOpen><TooltipTrigger asChild><Button variant="secondary" iconOnly aria-label="Search"><SearchIcon /></Button></TooltipTrigger><TooltipContent>Search cards <Kbd>⌘</Kbd><Kbd>K</Kbd></TooltipContent></Tooltip>
      </div>
    </TooltipProvider>
  ),
};
