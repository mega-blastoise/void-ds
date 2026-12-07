import {
  Card, CopyIcon, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, IconButton, MoreIcon,
  PencilIcon, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TrashIcon, VisuallyHidden,
} from '@void-ds/react';

const members = [
  { name: 'Ada Lovelace', role: 'Owner' },
  { name: 'Grace Hopper', role: 'Admin' },
  { name: 'Alan Turing', role: 'Member' },
];

export default function App() {
  return (
    <Card>
      <Table aria-label="Members">
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead align="end"><VisuallyHidden>Actions</VisuallyHidden></TableHead></TableRow></TableHeader>
        <TableBody>{members.map((m) => (
          <TableRow key={m.name}>
            <TableCell emphasis>{m.name}</TableCell>
            <TableCell>{m.role}</TableCell>
            <TableCell align="end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild><IconButton variant="ghost" tone="neutral" aria-label={`Actions for ${m.name}`}><MoreIcon /></IconButton></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem><PencilIcon />Edit</DropdownMenuItem>
                  <DropdownMenuItem><CopyIcon />Duplicate</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="danger"><TrashIcon />Remove</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}</TableBody>
      </Table>
    </Card>
  );
}
