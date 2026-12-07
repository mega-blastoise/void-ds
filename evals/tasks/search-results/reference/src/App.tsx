import { useState } from 'react';
import {
  Badge, Button, Card, Container, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle, Heading, Input, InputGroup, InputSlot,
  Link, Pagination, PaginationLink, SearchIcon, Stack, Text,
} from '@void-ds/react';

const results = [
  { title: 'Download an invoice', snippet: 'Every invoice is under Settings › Billing as a PDF.', section: 'Billing' },
  { title: 'Change the invoice email', snippet: 'Send invoices to finance instead of the owner.', section: 'Billing' },
  { title: 'Invoice line items', snippet: 'What each line on an invoice means.', section: 'Reference' },
];

export default function App() {
  const [query, setQuery] = useState('invoice');
  const found = results.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <Container size="md">
      <Stack gap={4}>
        <Heading level={1} size={3}>Search</Heading>
        <InputGroup>
          <InputSlot><SearchIcon /></InputSlot>
          <Input type="search" aria-label="Search help articles" value={query} onChange={(e) => setQuery(e.target.value)} />
        </InputGroup>
        <Text size="sm" tone="muted">{found.length} results</Text>
        {found.length ? (
          <Stack gap={3}>
            {found.map((r) => (
              <Card key={r.title} size="sm">
                <Stack gap={1}>
                  <Link href="#">{r.title}</Link>
                  <Text size="sm" tone="muted">{r.snippet}</Text>
                  <Badge variant="outline" tone="neutral">{r.section}</Badge>
                </Stack>
              </Card>
            ))}
          </Stack>
        ) : (
          <EmptyState>
            <EmptyStateTitle>No results for “{query}”</EmptyStateTitle>
            <EmptyStateDescription>Try a shorter search, or clear your filters.</EmptyStateDescription>
            <EmptyStateActions><Button variant="secondary" onClick={() => setQuery('')}>Clear filters</Button></EmptyStateActions>
          </EmptyState>
        )}
        <Pagination aria-label="Search results">
          <PaginationLink href="#" current>1</PaginationLink>
          <PaginationLink href="#">2</PaginationLink>
        </Pagination>
      </Stack>
    </Container>
  );
}
