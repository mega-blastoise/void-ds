import { Badge, Card, CardBody, Grid, Heading, Stack, Text } from '@void-ds/react';
import { z } from 'zod';
import { Format, Tone, voidFragment, type VoidFragment } from '../define';
import { formatValue } from '../format';

const Stat = z.object({
  label: z.string(),
  value: z.union([z.number(), z.string()]),
  format: Format.default('number'),
  /** Change since the previous period, as a fraction (0.12 = +12%). */
  delta: z.number().optional(),
  /** Whether a rise is good (success) or bad (danger). Default: up is good. */
  goodDirection: z.enum(['up', 'down']).default('up'),
  hint: z.string().optional(),
});

export const statGroup: VoidFragment = voidFragment({
  id: 'void-stat-group',
  name: 'Stat group',
  pattern: 'dashboard-header',
  summary: 'Headline numbers (KPIs, metrics, totals) with change since the last period.',
  tags: ['stats', 'metrics', 'kpi', 'numbers', 'summary', 'dashboard', 'totals'],
  props: z.object({
    title: z.string().default(''),
    currency: z.string().length(3).default('USD'),
  }),
  data: { stats: { source: 'stats', schema: z.array(Stat) } },
  interactions: {},
  layoutHints: { preferredPosition: { row: 1, col: 1 } },
  example: {
    props: { title: 'This month' },
    data: {
      stats: [
        { label: 'Revenue', value: 128400, format: 'currency', delta: 0.124 },
        { label: 'Active projects', value: 42, delta: -0.05 },
        { label: 'Churn', value: 0.021, format: 'percent', delta: -0.003, goodDirection: 'down' },
      ],
    },
  },
  render({ props, data }) {
    const stats = data.stats ?? [];
    const tone = (s: z.output<typeof Stat>): z.output<typeof Tone> => {
      if (!s.delta) return 'neutral';
      return (s.delta > 0) === (s.goodDirection === 'up') ? 'success' : 'danger';
    };
    return (
      <Stack gap={3}>
        {props.title ? <Heading level={2} size={4}>{props.title}</Heading> : null}
        <Grid cols="auto" gap={4}>
          {stats.map((s) => (
            <Card key={s.label} size="sm">
              <CardBody>
                <Stack gap={1}>
                  <Text size="sm" tone="muted">{s.label}</Text>
                  <Text size="lg" tone="strong">{typeof s.value === 'number' ? formatValue(s.value, s.format, props.currency) : s.value}</Text>
                  {s.delta !== undefined ? (
                    <Badge variant="soft" tone={tone(s)} size="sm">{`${s.delta > 0 ? '+' : ''}${formatValue(s.delta, 'percent')}`}</Badge>
                  ) : null}
                  {s.hint ? <Text size="xs" tone="muted">{s.hint}</Text> : null}
                </Stack>
              </CardBody>
            </Card>
          ))}
        </Grid>
      </Stack>
    );
  },
});
