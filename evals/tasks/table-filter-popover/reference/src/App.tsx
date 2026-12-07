import { useState } from 'react';
import {
  Badge, Button, Card, Checkbox, Choice, ChoiceLabel, Popover, PopoverClose, PopoverContent, PopoverFooter, PopoverHeader, PopoverTitle,
  PopoverTrigger, SlidersIcon, Stack, Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@void-ds/react';

const rows = [
  { name: 'Northwind', owner: 'Ada L.', status: 'Live', tone: 'success' },
  { name: 'Contoso', owner: 'Grace H.', status: 'Draft', tone: 'neutral' },
  { name: 'Fabrikam', owner: 'Alan T.', status: 'Review', tone: 'warning' },
] as const;
const STATUSES = ['Live', 'Draft', 'Review'] as const;

export default function App() {
  const [draft, setDraft] = useState<string[]>([...STATUSES]);
  const [shown, setShown] = useState<string[]>([...STATUSES]);
  const toggle = (s: string, on: boolean) => setDraft((d) => (on ? [...d, s] : d.filter((x) => x !== s)));
  return (
    <Card>
      <Stack gap={4}>
        <Stack direction="row" gap={2}>
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary"><SlidersIcon />Filter</Button></PopoverTrigger>
            <PopoverContent align="start" aria-label="Filter projects">
              <PopoverHeader><PopoverTitle>Status</PopoverTitle></PopoverHeader>
              <Stack gap={2}>
                {STATUSES.map((s) => (
                  <Choice key={s}><Checkbox checked={draft.includes(s)} onCheckedChange={(v) => toggle(s, v === true)} /><ChoiceLabel>{s}</ChoiceLabel></Choice>
                ))}
              </Stack>
              <PopoverFooter><PopoverClose asChild><Button size="sm" onClick={() => setShown(draft)}>Apply filter</Button></PopoverClose></PopoverFooter>
            </PopoverContent>
          </Popover>
        </Stack>
        <Table aria-label="Projects">
          <TableHeader><TableRow><TableHead>Project</TableHead><TableHead>Owner</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>{rows.filter((r) => shown.includes(r.status)).map((r) => (
            <TableRow key={r.name}><TableCell emphasis>{r.name}</TableCell><TableCell>{r.owner}</TableCell><TableCell><Badge tone={r.tone} variant="soft">{r.status}</Badge></TableCell></TableRow>
          ))}</TableBody>
        </Table>
      </Stack>
    </Card>
  );
}
