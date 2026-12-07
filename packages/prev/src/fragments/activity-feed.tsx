import { Avatar, Badge, Card, CardBody, CardHeader, CardTitle, Stack, Text } from '@void-ds/react';
import { z } from 'zod';
import { Tone, voidFragment, type VoidFragment } from '../define';
import { formatValue } from '../format';

const Event = z.object({
  actor: z.string(),
  action: z.string(),
  target: z.string().optional(),
  /** ISO date or timestamp. */
  at: z.union([z.string(), z.number()]),
  tag: z.string().optional(),
  tone: Tone.default('neutral'),
});

/** The text column takes the free space, so the tag stays on the event's line. */
const GROW = { flex: '1 1 6rem', minWidth: 0 };

export const activityFeed: VoidFragment = voidFragment({
  id: 'void-activity-feed',
  name: 'Activity feed',
  summary: 'Recent events in time order: who did what to which item, and when.',
  tags: ['activity', 'feed', 'events', 'history', 'audit', 'log', 'timeline', 'recent'],
  props: z.object({
    title: z.string().default('Recent activity'),
    limit: z.number().int().min(1).max(50).default(8),
  }),
  data: { events: { source: 'events', schema: z.array(Event) } },
  interactions: {},
  example: {
    data: {
      events: [
        { actor: 'Ada Lovelace', action: 'published', target: 'Q3 roadmap', at: '2026-12-04T10:00:00Z', tag: 'Live', tone: 'success' },
        { actor: 'Grace Hopper', action: 'commented on', target: 'Billing redesign', at: '2026-12-03T16:30:00Z' },
        { actor: 'Alan Turing', action: 'requested review of', target: 'Onboarding copy', at: '2026-12-02T09:15:00Z', tag: 'Review', tone: 'warning' },
      ],
    },
  },
  render({ props, data }) {
    const events = (data.events ?? []).slice(0, props.limit);
    const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    return (
      <Card>
        <CardHeader><CardTitle>{props.title}</CardTitle></CardHeader>
        <CardBody>
          <Stack gap={4} role="list">
              {events.map((e, i) => (
                  <Stack direction="row" gap={3} role="listitem" key={i}>
                    <Avatar size="sm" fallback={initials(e.actor)} />
                    <Stack gap={1} style={GROW}>
                      <Text size="sm"><b>{e.actor}</b> {e.action}{e.target ? <> <b>{e.target}</b></> : null}</Text>
                      <Text size="xs" tone="muted"><time dateTime={new Date(e.at).toISOString()}>{formatValue(e.at, 'date')}</time></Text>
                    </Stack>
                    {e.tag ? <Badge variant="soft" tone={e.tone} size="sm">{e.tag}</Badge> : null}
                  </Stack>
              ))}
          </Stack>
        </CardBody>
      </Card>
    );
  },
});
