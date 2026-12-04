import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, Button, Card, Heading, Skeleton, SkeletonText, Stack, Text } from '@void-ds/react';
import { useState } from 'react';

const meta = { title: 'T4 Feedback/Skeleton', component: Skeleton } satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

/** text lines, rect (media) and circle (avatar), composed like a card. */
export const Shapes: Story = {
  render: () => (
    <Card aria-busy="true" aria-label="Loading project" style={{ maxWidth: 360 }}>
      <Stack gap={4}>
        <Stack direction="row" gap={3} style={{ alignItems: 'center' }}>
          <Skeleton shape="circle" />
          <Stack gap={1} style={{ flex: 1 }}><Skeleton width="60%" /><Skeleton width="40%" /></Stack>
        </Stack>
        <Skeleton shape="rect" height="8rem" />
        <SkeletonText lines={3} />
      </Stack>
    </Card>
  ),
};

/** wrapping real content keeps its size; loaded shows it. */
export const Wrapping: Story = {
  render: function Render() {
    const [loading, setLoading] = useState(true);
    return (
      <Stack gap={4} style={{ maxWidth: 360 }} aria-busy={loading}>
        <Stack direction="row" gap={3} style={{ alignItems: 'center' }}>
          <Skeleton loading={loading}><Avatar fallback="AL" tone="accent" /></Skeleton>
          <Stack gap={1}>
            <Skeleton loading={loading}><Heading level={3} size={5}>Ada Lovelace</Heading></Skeleton>
            <Skeleton loading={loading}><Text size="sm" tone="muted">Owner · joined March</Text></Skeleton>
          </Stack>
        </Stack>
        <Button variant="secondary" size="sm" onClick={() => setLoading(!loading)}>{loading ? 'Show loaded' : 'Show loading'}</Button>
      </Stack>
    );
  },
};
