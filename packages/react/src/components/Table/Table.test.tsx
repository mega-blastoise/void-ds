import { describe, expect, test } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../test/axe';
import { Table, TableBody, TableCaption, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from '.';

describe('Table', () => {
  test('native table semantics, attributes, sort button', async () => {
    let sorted = 0;
    const { container } = render(
      <Table size="sm" variant="surface" striped interactive>
        <TableCaption>Projects</TableCaption>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead align="end" sort="descending" onSort={() => sorted++}>Pages</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow selected><TableCell emphasis>Northwind</TableCell><TableCell align="end">42</TableCell></TableRow>
          <TableEmpty colSpan={2}>No more projects</TableEmpty>
        </TableBody>
      </Table>,
    );
    const table = screen.getByRole('table', { name: 'Projects' });
    expect(table.dataset).toMatchObject({ size: 'sm', striped: '', interactive: '' });
    expect(table.parentElement!.dataset.variant).toBe('surface');
    const pages = screen.getByRole('columnheader', { name: /Pages/ });
    expect(pages.getAttribute('aria-sort')).toBe('descending');
    expect(pages.getAttribute('scope')).toBe('col');
    expect(screen.getByRole('columnheader', { name: 'Name' }).hasAttribute('aria-sort')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /Pages/ }));
    expect(sorted).toBe(1);
    expect(container.querySelector('tr[data-state="selected"]')).not.toBeNull();
    expect(screen.getByText('No more projects').getAttribute('colspan')).toBe('2');
    await expectNoAxeViolations(container);
  });
});
