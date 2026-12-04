import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Checkbox, Stack, Table, TableBody, TableCaption, TableCell, TableEmpty, TableFooter, TableHead, TableHeader, TableRow } from '@void-ds/react';
import { useState } from 'react';

const meta = { title: 'T2 Data/Table', component: Table } satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = [
  { name: 'Northwind', owner: 'Ada L.', status: 'Live', tone: 'success', pages: 42 },
  { name: 'Contoso', owner: 'Grace H.', status: 'Draft', tone: 'neutral', pages: 7 },
  { name: 'Fabrikam', owner: 'Alan T.', status: 'Review', tone: 'warning', pages: 19 },
] as const;

function Rows({ selected }: { selected?: string }) {
  return (
    <TableBody>
      {rows.map((r) => (
        <TableRow key={r.name} selected={r.name === selected}>
          <TableCell emphasis>{r.name}</TableCell><TableCell>{r.owner}</TableCell>
          <TableCell><Badge tone={r.tone} variant="soft">{r.status}</Badge></TableCell><TableCell align="end">{r.pages}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
}
const Head = () => <TableHeader><TableRow><TableHead>Project</TableHead><TableHead>Owner</TableHead><TableHead>Status</TableHead><TableHead align="end">Pages</TableHead></TableRow></TableHeader>;

/** default (plain), with caption and footer. */
export const Basic: Story = {
  render: () => (
    <Table aria-label="Projects">
      <TableCaption>3 projects</TableCaption>
      <Head /><Rows />
      <TableFooter><TableRow><TableCell>Total</TableCell><TableCell /><TableCell /><TableCell align="end">68</TableCell></TableRow></TableFooter>
    </Table>
  ),
};

/** surface variant, striped, compact (size sm), lg, hover (interactive), selected row. */
export const Variants: Story = {
  render: () => (
    <Stack gap={8}>
      <Table variant="surface" aria-label="Surface"><Head /><Rows /></Table>
      <Table striped aria-label="Striped"><Head /><Rows /></Table>
      <Table size="sm" aria-label="Compact"><Head /><Rows /></Table>
      <Table size="lg" interactive aria-label="Hover rows, one selected"><Head /><Rows selected="Contoso" /></Table>
    </Stack>
  ),
};

/** sorted column (aria-sort) and sort buttons. */
export const Sortable: Story = {
  render: function Render() {
    const [dir, setDir] = useState<'ascending' | 'descending'>('ascending');
    const sorted = [...rows].sort((a, b) => (dir === 'ascending' ? a.pages - b.pages : b.pages - a.pages));
    return (
      <Table aria-label="Projects by pages">
        <TableHeader><TableRow>
          <TableHead><Checkbox aria-label="Select all" /></TableHead><TableHead>Project</TableHead>
          <TableHead align="end" sort={dir} onSort={() => setDir(dir === 'ascending' ? 'descending' : 'ascending')}>Pages</TableHead>
        </TableRow></TableHeader>
        <TableBody>{sorted.map((r) => <TableRow key={r.name}><TableCell><Checkbox aria-label={`Select ${r.name}`} /></TableCell><TableCell emphasis>{r.name}</TableCell><TableCell align="end">{r.pages}</TableCell></TableRow>)}</TableBody>
      </Table>
    );
  },
};

/** empty: a full-width row. */
export const Empty: Story = {
  render: () => <Table aria-label="No projects"><Head /><TableBody><TableEmpty colSpan={4}>No projects match “acme”.</TableEmpty></TableBody></Table>,
};
