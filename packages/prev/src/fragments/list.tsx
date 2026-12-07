import { Avatar, Badge, Button, Card, CardBody, CardHeader, CardTitle, Stack, Text } from '@void-ds/react';
import { Fragment } from 'react';
import { z } from 'zod';
import { Tone, voidFragment, type VoidFragment } from '../define';

const Item = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  title: z.string(),
  description: z.string().optional(),
  meta: z.string().optional(),
  badge: z.string().optional(),
  tone: Tone.default('neutral'),
  /** Initials for an avatar (people lists). */
  initials: z.string().max(3).optional(),
});

/** The text column takes the free space, so badges and actions stay on the item's line. */
const GROW = { flex: '1 1 6rem', minWidth: 0 };

export const list: VoidFragment = voidFragment({
  id: 'void-list',
  name: 'List',
  summary: 'A short list of items (people, files, tasks) with a description, a status badge and an optional open action per item.',
  tags: ['list', 'items', 'people', 'members', 'tasks', 'files', 'inbox'],
  props: z.object({
    title: z.string().default(''),
    actionLabel: z.string().default(''),
    emptyText: z.string().default('Nothing here yet.'),
  }),
  data: { items: { source: 'items', schema: z.array(Item) } },
  interactions: { open: z.object({ id: z.union([z.string(), z.number()]) }) },
  example: {
    props: { title: 'Team', actionLabel: 'View' },
    data: {
      items: [
        { id: 1, title: 'Ada Lovelace', description: 'ada@northwind.example', badge: 'Owner', tone: 'accent', initials: 'AL' },
        { id: 2, title: 'Grace Hopper', description: 'grace@northwind.example', badge: 'Admin', initials: 'GH' },
        { id: 3, title: 'Alan Turing', description: 'alan@northwind.example', badge: 'Invited', tone: 'warning', initials: 'AT' },
      ],
    },
  },
  render({ props, data, on }) {
    const items = data.items ?? [];
    return (
      <Card>
        {props.title ? <CardHeader><CardTitle>{props.title}</CardTitle></CardHeader> : null}
        <CardBody>
          {items.length === 0 ? <Text tone="muted">{props.emptyText}</Text> : (
            <Stack gap={4} role="list">
                {items.map((it) => (
                  <Fragment key={it.id ?? it.title}>
                      <Stack direction="row" gap={3} role="listitem">
                        {it.initials ? <Avatar size="sm" fallback={it.initials} /> : null}
                        <Stack gap={1} style={GROW}>
                          <Text size="sm" tone="strong">{it.title}</Text>
                          {it.description ? <Text size="sm" tone="muted">{it.description}</Text> : null}
                        </Stack>
                        {it.meta ? <Text size="xs" tone="muted">{it.meta}</Text> : null}
                        {it.badge ? <Badge variant="soft" tone={it.tone}>{it.badge}</Badge> : null}
                        {props.actionLabel && it.id !== undefined ? <Button size="sm" variant="secondary" aria-label={`${props.actionLabel} ${it.title}`} {...on('open', { id: it.id })}>{props.actionLabel}</Button> : null}
                      </Stack>
                  </Fragment>
                ))}
            </Stack>
          )}
        </CardBody>
      </Card>
    );
  },
});
