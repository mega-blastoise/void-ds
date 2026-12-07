import { Button, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle } from '@void-ds/react';
import { z } from 'zod';
import { voidFragment, type VoidFragment } from '../define';

export const emptyState: VoidFragment = voidFragment({
  id: 'void-empty-state',
  name: 'Empty state',
  pattern: 'empty-state',
  summary: 'A placeholder for a view with no content yet, naming the one action that fills it.',
  tags: ['empty', 'blank', 'zero', 'onboarding', 'first-run', 'placeholder', 'nothing'],
  props: z.object({
    title: z.string().default('Nothing here yet'),
    description: z.string().default(''),
    actionLabel: z.string().default(''),
    variant: z.enum(['plain', 'dashed', 'surface']).default('surface'),
    size: z.enum(['sm', 'md', 'lg']).default('md'),
  }),
  data: {},
  interactions: { action: z.object({}) },
  example: { props: { title: 'No projects yet', description: 'Create a project to start tracking work with your team.', actionLabel: 'Create project' }, data: {} },
  render({ props, on }) {
    return (
      <EmptyState variant={props.variant} size={props.size}>
        <EmptyStateTitle level={2}>{props.title}</EmptyStateTitle>
        {props.description ? <EmptyStateDescription>{props.description}</EmptyStateDescription> : null}
        {props.actionLabel ? <EmptyStateActions><Button {...on('action', {})}>{props.actionLabel}</Button></EmptyStateActions> : null}
      </EmptyState>
    );
  },
});
