import { beforeAll, describe, expect, test } from 'bun:test';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { radixPolyfills } from '../../../test/polyfills';
import { expectNoAxeViolations } from '../../../test/axe';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogHeading, DialogIcon, DialogTitle, DialogTrigger } from '.';
import { ThemeScope } from '../../lib/theme-scope';
import { Button } from '../Button';

beforeAll(radixPolyfills);

describe('Dialog', () => {
  test('opens from the trigger, is labelled, closes on Escape and returns focus', async () => {
    render(
      <Dialog>
        <DialogTrigger asChild><Button>Rename</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogHeading><DialogTitle>Rename deck</DialogTitle><DialogDescription>Visible on your profile.</DialogDescription></DialogHeading></DialogHeader>
          <DialogBody><input aria-label="Name" /></DialogBody>
          <DialogFooter><Button>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    const trigger = screen.getByRole('button', { name: 'Rename' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Rename deck' });
    expect(dialog.className).toBe('void-dialog');
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy();
    expect(dialog.parentElement!.className).toBe('void-dialog-overlay');
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('void-dialog__close');
    await expectNoAxeViolations(dialog);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  test('portalled overlay follows the nearest ThemeScope', async () => {
    render(<ThemeScope brand="neon" mode="dark"><Dialog defaultOpen><DialogContent><DialogTitle>T</DialogTitle><DialogDescription>D</DialogDescription></DialogContent></Dialog></ThemeScope>);
    const dialog = await screen.findByRole('dialog');
    const overlay = dialog.closest('.void-dialog-overlay')!;
    expect(overlay.getAttribute('data-void-brand')).toBe('neon');
    expect(overlay.getAttribute('data-void-mode')).toBe('dark');
  });

  test('AlertDialog: role alertdialog, focus starts on Cancel, tone icon', async () => {
    let deleted = false;
    render(
      <AlertDialog>
        <AlertDialogTrigger asChild><Button variant="danger">Delete</Button></AlertDialogTrigger>
        <AlertDialogContent>
          <DialogHeader><DialogIcon tone="danger">!</DialogIcon><DialogHeading><AlertDialogTitle>Delete “Lost Box”?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></DialogHeading></DialogHeader>
          <DialogFooter variant="bar"><AlertDialogCancel asChild><Button variant="secondary">Cancel</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="danger" onClick={() => (deleted = true)}>Delete deck</Button></AlertDialogAction></DialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete “Lost Box”?' });
    expect(document.activeElement?.textContent).toBe('Cancel');
    expect(dialog.querySelector('.void-dialog__icon')!.getAttribute('data-tone')).toBe('danger');
    expect(dialog.querySelector('.void-dialog__footer')!.getAttribute('data-variant')).toBe('bar');
    await userEvent.click(screen.getByRole('button', { name: 'Delete deck' }));
    expect(deleted).toBe(true);
  });
});
