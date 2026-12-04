import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertIcon, Button, Dialog, DialogClose, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogHeading, DialogIcon, DialogTitle, DialogTrigger, Field, Input, Label } from '@void-ds/react';

const meta = { title: 'T3 Overlays/Dialog', component: DialogContent, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof DialogContent>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Form: Story = {
  render: () => (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogHeader><DialogHeading><DialogTitle>Rename deck</DialogTitle><DialogDescription>Names are visible on your public profile.</DialogDescription></DialogHeading></DialogHeader>
        <DialogBody><Field><Label>Name</Label><Input defaultValue="Gardevoir ex" /></Field></DialogBody>
        <DialogFooter><Button variant="secondary">Cancel</Button><Button>Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
export const DestructiveAlert: Story = {
  render: () => (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <DialogHeader><DialogIcon tone="danger"><AlertIcon /></DialogIcon><DialogHeading><AlertDialogTitle>Delete “Lost Box”?</AlertDialogTitle><AlertDialogDescription>This permanently removes the deck and its 14 versions.</AlertDialogDescription></DialogHeading></DialogHeader>
        <DialogFooter variant="bar"><AlertDialogCancel asChild><Button variant="secondary">Cancel</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="danger">Delete deck</Button></AlertDialogAction></DialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};
/** Keyboard: open, trap focus, Escape closes and returns focus to the trigger. */
export const KeyboardFlow: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild><Button>Open dialog</Button></DialogTrigger>
      <DialogContent><DialogHeader><DialogHeading><DialogTitle>Keyboard</DialogTitle><DialogDescription>Esc to close.</DialogDescription></DialogHeading></DialogHeader><DialogFooter><DialogClose asChild><Button>Close</Button></DialogClose></DialogFooter></DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Open dialog' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole('dialog', { name: 'Keyboard' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
