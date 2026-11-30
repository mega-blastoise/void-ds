import { beforeAll, describe, expect, test } from 'bun:test';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { radixPolyfills } from '../../../test/polyfills';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '.';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../Popover';
import { Button } from '../Button';

beforeAll(radixPolyfills);

describe('DropdownMenu / Popover / Tooltip', () => {
  test('menu opens with the keyboard; items, shortcut, danger, checkbox item', async () => {
    let picked = '';
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="secondary">Deck actions</Button></DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem shortcut="⌘D" onSelect={() => (picked = 'dup')}>Duplicate</DropdownMenuItem>
          <DropdownMenuCheckboxItem checked>Show images</DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="danger">Delete deck</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    screen.getByRole('button', { name: 'Deck actions' }).focus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu');
    expect(menu.className).toBe('void-menu');
    expect(screen.getByRole('menuitemcheckbox', { name: 'Show images' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText('⌘D').className).toBe('void-menu__shortcut');
    expect(screen.getByRole('menuitem', { name: 'Delete deck' }).dataset.variant).toBe('danger');
    await userEvent.click(screen.getByRole('menuitem', { name: /Duplicate/ }));
    expect(picked).toBe('dup');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  test('popover opens on click and closes on Escape', async () => {
    render(<Popover><PopoverTrigger asChild><Button>Filters</Button></PopoverTrigger><PopoverContent aria-label="Filters"><PopoverTitle>Filter cards</PopoverTitle></PopoverContent></Popover>);
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    const content = await screen.findByRole('dialog', { name: 'Filters' });
    expect(content.className).toBe('void-popover');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  test('tooltip appears on focus with role tooltip', async () => {
    render(<TooltipProvider delayDuration={0}><Tooltip><TooltipTrigger asChild><Button iconOnly aria-label="Copy">c</Button></TooltipTrigger><TooltipContent>Copy deck list</TooltipContent></Tooltip></TooltipProvider>);
    await userEvent.tab();
    const tip = await screen.findByRole('tooltip');
    expect(tip.textContent).toContain('Copy deck list');
  });
});
