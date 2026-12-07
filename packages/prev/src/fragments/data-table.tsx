import { Badge, Button, ButtonGroup, Card, CardBody, CardHeader, CardTitle, ChevronLeftIcon, ChevronRightIcon, Pagination, PaginationSummary, Stack, Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from '@void-ds/react';
import { z } from 'zod';
import { Format, Primitive, Tone, voidFragment, type VoidFragment } from '../define';
import { formatValue, isNumeric, labelFor } from '../format';

/** Renders TableHead's sort button; the click reaches prev through the th's interaction attributes. */
const noop = () => {};

const Column = z.object({
  key: z.string(),
  label: z.string().optional(),
  format: Format.default('text'),
});
const Row = z.record(z.string(), z.union([Primitive, z.object({ value: Primitive, tone: Tone })]));

export const dataTable: VoidFragment = voidFragment({
  id: 'void-data-table',
  name: 'Data table',
  pattern: 'table-toolbar',
  summary: 'A table of records with typed columns, sort headers and pagination.',
  tags: ['table', 'records', 'list', 'rows', 'data', 'grid', 'pagination'],
  props: z.object({
    title: z.string().default(''),
    /** Empty: one column per key of the first row. */
    columns: z.array(Column).default([]),
    density: z.enum(['sm', 'md', 'lg']).default('md'),
    striped: z.boolean().default(false),
    page: z.number().int().min(1).default(1),
    pageSize: z.number().int().min(1).max(100).default(10),
    sortKey: z.string().default(''),
    sortDirection: z.enum(['ascending', 'descending']).default('ascending'),
    currency: z.string().length(3).default('USD'),
  }),
  data: { rows: { source: 'rows', schema: z.array(Row) } },
  interactions: {
    page: z.object({ page: z.number().int() }),
    sort: z.object({ key: z.string(), direction: z.enum(['ascending', 'descending']) }),
  },
  layoutHints: { minWidth: '60%', priority: 'primary' },
  example: {
    props: { title: 'Projects', columns: [{ key: 'name', label: 'Project' }, { key: 'owner' }, { key: 'status', format: 'badge' }, { key: 'budget', format: 'currency' }] },
    data: {
      rows: [
        { name: 'Northwind', owner: 'Ada L.', status: { value: 'Live', tone: 'success' }, budget: 48000 },
        { name: 'Contoso', owner: 'Grace H.', status: { value: 'Draft', tone: 'neutral' }, budget: 12500 },
        { name: 'Fabrikam', owner: 'Alan T.', status: { value: 'Review', tone: 'warning' }, budget: 30250 },
      ],
    },
  },
  render({ props, data, on }) {
    const rows = data.rows ?? [];
    const columns = props.columns.length ? props.columns : Object.keys(rows[0] ?? {}).map((key) => ({ key, label: undefined, format: 'text' as const }));
    const cell = (v: z.output<typeof Row>[string] | undefined) => (v !== null && typeof v === 'object' ? v : { value: v ?? null, tone: undefined });
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / props.pageSize));
    const page = Math.min(props.page, pages);
    const shown = rows.slice((page - 1) * props.pageSize, page * props.pageSize);
    const label = props.title || 'Records';
    return (
      <Card>
        {props.title ? <CardHeader><CardTitle>{props.title}</CardTitle></CardHeader> : null}
        <CardBody>
          <Stack gap={4}>
            <Table aria-label={label} size={props.density} striped={props.striped}>
              <TableHeader>
                <TableRow>
                  {columns.map((c) => {
                    const sorted = props.sortKey === c.key;
                    const next = sorted && props.sortDirection === 'ascending' ? 'descending' : 'ascending';
                    return (
                      <TableHead key={c.key} align={isNumeric(c.format) ? 'end' : 'start'} sort={sorted ? props.sortDirection : 'none'} onSort={noop} {...on('sort', { key: c.key, direction: next })}>
                        {c.label ?? labelFor(c.key)}
                      </TableHead>
                    );
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.length === 0 ? <TableEmpty colSpan={Math.max(columns.length, 1)}>No records match.</TableEmpty> : shown.map((row, i) => (
                  <TableRow key={i}>
                    {columns.map((c, ci) => {
                      const { value, tone } = cell(row[c.key]);
                      const text = formatValue(value, c.format, props.currency);
                      return (
                        <TableCell key={c.key} align={isNumeric(c.format) ? 'end' : 'start'} emphasis={ci === 0}>
                          {c.format === 'badge' ? <Badge variant="soft" tone={tone ?? 'neutral'}>{text}</Badge> : text}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {pages > 1 ? (
              <Pagination justify="between" aria-label={`${label} pages`}>
                <PaginationSummary>Showing <b>{(page - 1) * props.pageSize + 1}</b> to <b>{(page - 1) * props.pageSize + shown.length}</b> of <b>{total}</b></PaginationSummary>
                <ButtonGroup>
                  <Button variant="secondary" aria-label="Previous page" disabled={page <= 1} {...on('page', { page: page - 1 })}><ChevronLeftIcon /></Button>
                  <Button variant="secondary" aria-label="Next page" disabled={page >= pages} {...on('page', { page: page + 1 })}><ChevronRightIcon /></Button>
                </ButtonGroup>
              </Pagination>
            ) : null}
          </Stack>
        </CardBody>
      </Card>
    );
  },
});
