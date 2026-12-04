import { Avatar, Button, Card, Heading, Skeleton, SkeletonText, Stack, Text, VisuallyHidden } from '@void-ds/react';
import { useState } from 'react';

/** Text lines, a block and a circle, laid out like the card that will load. */
export function Shapes() {
  return (
    <Card aria-busy="true" style={{ maxWidth: 360 }}>
      <VisuallyHidden>Loading project</VisuallyHidden>
      <Stack gap={4}>
        <Stack direction="row" gap={3} style={{ alignItems: 'center' }}>
          <Skeleton shape="circle" />
          <Stack gap={1} style={{ flex: 1 }}><Skeleton width="60%" /><Skeleton width="40%" /></Stack>
        </Stack>
        <Skeleton shape="rect" height="8rem" />
        <SkeletonText lines={3} />
      </Stack>
    </Card>
  );
}

/** Wrap the real content: it keeps its size while loading, so nothing jumps when it arrives. */
export function Wrapping() {
  const [loading, setLoading] = useState(true);
  return (
    <Stack gap={4} style={{ maxWidth: 360 }}>
      <Stack direction="row" gap={3} style={{ alignItems: 'center' }} aria-busy={loading}>
        <Skeleton loading={loading}><Avatar fallback="AL" tone="accent" /></Skeleton>
        <Stack gap={1}>
          <Skeleton loading={loading}><Heading level={3} size={5}>Ada Lovelace</Heading></Skeleton>
          <Skeleton loading={loading}><Text size="sm" tone="muted">Owner · joined March</Text></Skeleton>
        </Stack>
      </Stack>
      <Stack direction="row"><Button variant="secondary" size="sm" onClick={() => setLoading(!loading)}>{loading ? 'Show content' : 'Show skeleton'}</Button></Stack>
    </Stack>
  );
}
