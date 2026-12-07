import { Badge, Card, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@void-ds/react';

const rows = [
  { name: 'Northwind', owner: 'Ada L.', status: 'Live', tone: 'success' },
  { name: 'Contoso', owner: 'Grace H.', status: 'Draft', tone: 'neutral' },
  { name: 'Fabrikam', owner: 'Alan T.', status: 'Review', tone: 'warning' },
] as const;

export default function App() {
  return (
    <Card>
      <Table aria-label="Projects">
        <TableHeader><TableRow><TableHead>Project</TableHead><TableHead>Owner</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map((r) => (
          <TableRow key={r.name}><TableCell emphasis>{r.name}</TableCell><TableCell>{r.owner}</TableCell><TableCell><Badge tone={r.tone} variant="soft">{r.status}</Badge></TableCell></TableRow>
        ))}</TableBody>
      </Table>
    </Card>
  );
}
