import type { Meta, StoryObj } from '@storybook/react-vite';
import { Spinner, Text } from '@void-ds/react';
import { Row } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/Spinner', component: Spinner } satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;
/** Default sizes, an accent spinner and an inline "Syncing…" label. */
export const Default: Story = {
  render: () => (
    <Row gap={24}>
      {(['sm', 'md', 'lg', 'xl'] as const).map((s) => <Spinner key={s} size={s} />)}
      <span style={{ color: 'var(--void-sys-color-accent)' }}><Spinner size="xl" label="Loading decks" /></span>
      <Text size="sm" tone="muted" asChild><span style={{ display: 'inline-flex', gap: 'var(--void-sys-space-2)', alignItems: 'center' }}><Spinner size="sm" aria-hidden="true" />Syncing set data…</span></Text>
    </Row>
  ),
};
