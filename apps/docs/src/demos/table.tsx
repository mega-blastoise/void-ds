import { Badge, Checkbox, Stack, Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@void-ds/react';
import { useState } from 'react';

const projects = [
  { name: 'Northwind', owner: 'Ada L.', status: 'Live', tone: 'success', pages: 42 },
  { name: 'Contoso', owner: 'Grace H.', status: 'Draft', tone: 'neutral', pages: 7 },
  { name: 'Fabrikam', owner: 'Alan T.', status: 'Review', tone: 'warning', pages: 19 },
] as const;

/** Header, body, footer and caption. Numbers align to the end. */
export function Basic() {
  return (
    <Table>
      <TableCaption>3 projects · 68 pages</TableCaption>
      <TableHeader>
        <TableRow><TableHead>Project</TableHead><TableHead>Owner</TableHead><TableHead>Status</TableHead><TableHead align="end">Pages</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {projects.map((p) => (
          <TableRow key={p.name}>
            <TableCell emphasis>{p.name}</TableCell>
            <TableCell>{p.owner}</TableCell>
            <TableCell><Badge tone={p.tone} variant="soft">{p.status}</Badge></TableCell>
            <TableCell align="end">{p.pages}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter><TableRow><TableCell>Total</TableCell><TableCell /><TableCell /><TableCell align="end">68</TableCell></TableRow></TableFooter>
    </Table>
  );
}

/** A sortable column and selectable rows. The sorted header carries aria-sort. */
export function Sortable() {
  const [dir, setDir] = useState<'ascending' | 'descending'>('descending');
  const [selected, setSelected] = useState<string[]>(['Northwind']);
  const rows = [...projects].sort((a, b) => (dir === 'ascending' ? a.pages - b.pages : b.pages - a.pages));
  const toggle = (name: string) => setSelected((s) => (s.includes(name) ? s.filter((n) => n !== name) : [...s, name]));
  return (
    <Table interactive aria-label="Projects by size">
      <TableHeader>
        <TableRow>
          <TableHead><Checkbox aria-label="Select all projects" checked={selected.length === rows.length ? true : selected.length ? 'indeterminate' : false} onCheckedChange={(c) => setSelected(c === true ? rows.map((r) => r.name) : [])} /></TableHead>
          <TableHead>Project</TableHead>
          <TableHead align="end" sort={dir} onSort={() => setDir(dir === 'ascending' ? 'descending' : 'ascending')}>Pages</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((p) => (
          <TableRow key={p.name} selected={selected.includes(p.name)}>
            <TableCell><Checkbox aria-label={`Select ${p.name}`} checked={selected.includes(p.name)} onCheckedChange={() => toggle(p.name)} /></TableCell>
            <TableCell emphasis>{p.name}</TableCell>
            <TableCell align="end">{p.pages}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** surface puts the table on a raised card; size and striped change density. */
export function Variants() {
  const body = (
    <>
      <TableHeader><TableRow><TableHead>Project</TableHead><TableHead align="end">Pages</TableHead></TableRow></TableHeader>
      <TableBody>{projects.map((p) => <TableRow key={p.name}><TableCell emphasis>{p.name}</TableCell><TableCell align="end">{p.pages}</TableCell></TableRow>)}</TableBody>
    </>
  );
  return (
    <Stack gap={6}>
      <Table variant="surface" aria-label="Surface table">{body}</Table>
      <Table size="sm" striped aria-label="Compact striped table">{body}</Table>
    </Stack>
  );
}
