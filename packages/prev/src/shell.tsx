// Frame shell states (§7.2 "Shell"): what a fragment cell shows while loading,
// when its data is missing, and when it fails. Built from Void components only,
// replacing prev's inline-styled "Loading..." placeholder.
import { Alert, Card, CardBody, EmptyState, EmptyStateDescription, EmptyStateTitle, SkeletonText, Spinner, Stack, Text } from '@void-ds/react';
import type { ReactNode } from 'react';

/** Placeholder for a fragment whose data is still streaming in. */
export function FragmentSkeleton({ lines = 3 }: { lines?: number }): ReactNode {
  return (
    <Card aria-busy="true" aria-label="Loading">
      <CardBody><SkeletonText lines={lines} /></CardBody>
    </Card>
  );
}

/** A whole frame waiting on composition. */
export function FrameLoading({ label = 'Composing the view' }: { label?: string }): ReactNode {
  return (
    <Stack direction="row" gap={3} role="status">
      <Spinner />
      <Text tone="muted">{label}</Text>
    </Stack>
  );
}

/** Missing data: say what's missing and how to fill it. */
export function FragmentEmpty({ title, description }: { title: string; description?: string }): ReactNode {
  return (
    <EmptyState variant="dashed" size="sm">
      <EmptyStateTitle>{title}</EmptyStateTitle>
      {description ? <EmptyStateDescription>{description}</EmptyStateDescription> : null}
    </EmptyState>
  );
}

/** A fragment that couldn't render: what went wrong, in plain words, with the first few details. */
export function FragmentError({ title, details = [] }: { title: string; details?: string[] }): ReactNode {
  return (
    <Alert tone="danger" title={title}>
      {details.length ? <ul>{details.map((d) => <li key={d}>{d}</li>)}</ul> : 'Reload the frame or ask the agent to compose it again.'}
    </Alert>
  );
}
