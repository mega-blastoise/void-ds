import {
  ArrowLeftIcon, ArrowRightIcon, Button, ButtonGroup, ChevronLeftIcon, ChevronRightIcon, getPageRange,
  Pagination, PaginationEllipsis, PaginationLink, PaginationSummary, Stack,
} from '@void-ds/react';
import { useState } from 'react';

export function Numbered() {
  const [page, setPage] = useState(2);
  const total = 10;
  return (
    <Pagination justify="between" aria-label="Results">
      <PaginationSummary>Showing <b>{(page - 1) * 10 + 1}</b> to <b>{page * 10}</b> of <b>97</b> results</PaginationSummary>
      <ButtonGroup>
        <Button variant="secondary" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeftIcon /></Button>
        {getPageRange(page, total).map((p, i) =>
          p === 'ellipsis'
            ? <PaginationEllipsis key={`e${i}`} />
            : <Button key={p} variant="secondary" aria-current={p === page ? 'page' : undefined} onClick={() => setPage(p)}>{p}</Button>,
        )}
        <Button variant="secondary" aria-label="Next page" disabled={page === total} onClick={() => setPage(page + 1)}><ChevronRightIcon /></Button>
      </ButtonGroup>
    </Pagination>
  );
}

export function Underline() {
  return (
    <Stack gap={6}>
      <Pagination variant="underline" aria-label="Archive">
        <PaginationLink href="#underline" edge="start" disabled><ArrowLeftIcon />Previous</PaginationLink>
        {getPageRange(1, 10).map((p, i) => (p === 'ellipsis' ? <PaginationEllipsis key={`e${i}`} /> : <PaginationLink key={p} href="#underline" current={p === 1}>{p}</PaginationLink>))}
        <PaginationLink href="#underline" edge="end">Next<ArrowRightIcon /></PaginationLink>
      </Pagination>
    </Stack>
  );
}
