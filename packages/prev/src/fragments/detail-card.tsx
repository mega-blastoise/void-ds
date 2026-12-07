import { Badge, Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, Grid, Separator, Stack, Text } from '@void-ds/react';
import { Fragment } from 'react';
import { z } from 'zod';
import { Format, Primitive, Tone, voidFragment, type VoidFragment } from '../define';
import { formatValue, labelFor } from '../format';

const Field = z.object({ key: z.string(), label: z.string().optional(), format: Format.default('text') });

export const detailCard: VoidFragment = voidFragment({
  id: 'void-detail-card',
  name: 'Detail card',
  summary: 'One record\'s fields as labelled values, with an optional status and primary action. Pairs with a data table as the detail pane.',
  tags: ['detail', 'record', 'profile', 'summary', 'fields', 'inspector', 'selected'],
  props: z.object({
    title: z.string().default(''),
    description: z.string().default(''),
    /** Empty: every key of the record. */
    fields: z.array(Field).default([]),
    statusKey: z.string().default(''),
    statusTone: Tone.default('neutral'),
    actionLabel: z.string().default(''),
    currency: z.string().length(3).default('USD'),
  }),
  data: { record: { source: 'record', schema: z.record(z.string(), Primitive) } },
  interactions: { action: z.object({ id: z.union([z.string(), z.number()]).optional() }) },
  example: {
    props: { title: 'Northwind', description: 'Owned by Ada L.', fields: [{ key: 'plan' }, { key: 'seats', format: 'number' }, { key: 'renewsOn', format: 'date' }], statusKey: 'status', statusTone: 'success', actionLabel: 'Open project' },
    data: { record: { id: 'p_1', status: 'Live', plan: 'Team', seats: 24, renewsOn: '2027-03-01' } },
  },
  render({ props, data, on }) {
    const record = data.record ?? {};
    const fields = props.fields.length ? props.fields : Object.keys(record).filter((k) => k !== props.statusKey).map((key) => ({ key, label: undefined, format: 'text' as const }));
    const status = props.statusKey ? record[props.statusKey] : undefined;
    const id = record['id'];
    return (
      <Card>
        <CardHeader>
          <div>
            <CardTitle>{props.title || 'Details'}</CardTitle>
            {props.description ? <CardDescription>{props.description}</CardDescription> : null}
          </div>
          {status !== undefined && status !== null ? <Badge variant="soft" tone={props.statusTone}>{String(status)}</Badge> : null}
        </CardHeader>
        <CardBody>
          <Stack gap={3}>
            {fields.map((f, i) => (
              <Fragment key={f.key}>
                {i > 0 ? <Separator /> : null}
                <Grid cols={2} gap={4}>
                  <Text size="sm" tone="muted">{f.label ?? labelFor(f.key)}</Text>
                  <Text size="sm" tone="strong">{formatValue(record[f.key], f.format, props.currency)}</Text>
                </Grid>
              </Fragment>
            ))}
          </Stack>
        </CardBody>
        {props.actionLabel ? (
          <CardFooter><Button {...on('action', typeof id === 'string' || typeof id === 'number' ? { id } : {})}>{props.actionLabel}</Button></CardFooter>
        ) : null}
      </Card>
    );
  },
});
