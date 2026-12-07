import { Card, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@void-ds/react';

const members = [
  { name: 'Ada Lovelace', role: 'Owner' },
  { name: 'Grace Hopper', role: 'Admin' },
  { name: 'Alan Turing', role: 'Member' },
];

export default function App() {
  return (
    <Card>
      <Table aria-label="Members">
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead></TableRow></TableHeader>
        <TableBody>{members.map((m) => (
          <TableRow key={m.name}><TableCell emphasis>{m.name}</TableCell><TableCell>{m.role}</TableCell></TableRow>
        ))}</TableBody>
      </Table>
    </Card>
  );
}
