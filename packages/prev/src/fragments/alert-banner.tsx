import { Alert, Button } from '@void-ds/react';
import { z } from 'zod';
import { Tone, voidFragment, type VoidFragment } from '../define';

export const alertBanner: VoidFragment = voidFragment({
  id: 'void-alert-banner',
  name: 'Alert banner',
  summary: 'A status message across the top of a view: an outage, a warning, a success or a required next step, with an optional action.',
  tags: ['alert', 'banner', 'notice', 'warning', 'error', 'status', 'message', 'announcement'],
  props: z.object({
    tone: Tone.default('info'),
    variant: z.enum(['soft', 'surface', 'outline', 'bar']).default('soft'),
    title: z.string().default(''),
    message: z.string().default(''),
    actionLabel: z.string().default(''),
  }),
  data: { message: { source: 'message', schema: z.object({ title: z.string().optional(), message: z.string(), tone: Tone.optional() }), required: false } },
  interactions: { action: z.object({}) },
  layoutHints: { minWidth: '100%', preferredPosition: { row: 1, col: 1 } },
  example: { props: { tone: 'warning', title: 'Billing details needed', message: 'Add a payment method by 1 January to keep your projects running.', actionLabel: 'Add payment method' }, data: {} },
  render({ props, data, on }) {
    const title = data.message?.title ?? props.title;
    const message = data.message?.message ?? props.message;
    return (
      <Alert tone={data.message?.tone ?? props.tone} variant={props.variant} title={title || undefined}>
        {message}
        {props.actionLabel ? <> <Button size="sm" variant="secondary" {...on('action', {})}>{props.actionLabel}</Button></> : null}
      </Alert>
    );
  },
});
