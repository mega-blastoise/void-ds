import {
  Badge, Button, ButtonGroup, Card, ChevronLeftIcon, ChevronRightIcon, Input, InputGroup, InputSlot, Pagination, PaginationSummary,
  SearchIcon, Select, SelectContent, SelectItem, SelectTrigger, Stack, Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@void-ds/react';

const users = [
  { name: 'Ada Lovelace', email: 'ada@northwind.example', role: 'Owner', status: 'Active', tone: 'success' },
  { name: 'Grace Hopper', email: 'grace@northwind.example', role: 'Admin', status: 'Active', tone: 'success' },
  { name: 'Alan Turing', email: 'alan@northwind.example', role: 'Member', status: 'Invited', tone: 'neutral' },
] as const;

export default function App() {
  return (
    <Card>
      <Stack gap={4}>
        <Stack direction="row" gap={3}>
          <InputGroup>
            <InputSlot><SearchIcon /></InputSlot>
            <Input aria-label="Search users" placeholder="Search users" />
          </InputGroup>
          <Select defaultValue="all">
            <SelectTrigger aria-label="Role" />
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="member">Member</SelectItem>
            </SelectContent>
          </Select>
        </Stack>
        <Table aria-label="Users">
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>{users.map((u) => (
            <TableRow key={u.email}>
              <TableCell emphasis>{u.name}</TableCell><TableCell>{u.email}</TableCell><TableCell>{u.role}</TableCell>
              <TableCell><Badge tone={u.tone} variant="soft">{u.status}</Badge></TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
        <Pagination justify="between" aria-label="Users">
          <PaginationSummary>Showing <b>1</b> to <b>3</b> of <b>24</b></PaginationSummary>
          <ButtonGroup>
            <Button variant="secondary" aria-label="Previous page" disabled><ChevronLeftIcon /></Button>
            <Button variant="secondary" aria-label="Next page"><ChevronRightIcon /></Button>
          </ButtonGroup>
        </Pagination>
      </Stack>
    </Card>
  );
}
