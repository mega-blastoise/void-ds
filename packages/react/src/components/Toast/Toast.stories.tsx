import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Avatar, Button, ChevronDownIcon, SearchIcon, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuHeader, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, Kbd, Popover, PopoverContent, PopoverDescription, PopoverFooter, PopoverHeader, PopoverTitle, PopoverTrigger, Toast, ToastAction, ToastProvider, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, Checkbox, Choice, ChoiceLabel, Stack } from '@void-ds/react';

const meta = { title: 'T3 Overlays/Toast', component: Toast } satisfies Meta<typeof Toast>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Open toasts: with actions, danger, and inverted. Swipe right (or press Esc when focused) to dismiss. */
export const Toasts: Story = {
  render: () => (
    <ToastProvider duration={1e9}>
      <Toast open tone="success" title="Deck saved" description="Version 14 of “Gardevoir ex”." actions={<><ToastAction altText="Undo save">Undo</ToastAction><ToastAction altText="View history" tone="neutral">View history</ToastAction></>} />
      <Toast open tone="danger" title="Import failed" description="Line 14: unknown card “Iono (PAL)”." />
      <Toast open variant="inverted" title="Link copied" icon={null} />
    </ToastProvider>
  ),
};

/** A single dismissable toast: swipe it right to see the swipe/exit animation. */
export const SwipeToDismiss: Story = {
  render: () => <ToastProvider swipeDirection="right" duration={1e9}><Toast open tone="info" title="Swipe me" description="Drag right to dismiss." /></ToastProvider>,
};
