import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code, Container, Eyebrow, Grid, Heading, Kbd, Link, Pre, Prose, Separator, SeparatorLabel, Spinner, Stack, Text } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/Layout', component: Stack } satisfies Meta<typeof Stack>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Layout: Story = {
  render: () => (
    <Container size="sm">
      <Section title="Stack · Grid"><Grid cols={3} gap={2}>{[1, 2, 3, 4, 5, 6].map((n) => <div key={n} style={{ padding: 'var(--void-sys-space-3)', background: 'var(--void-sys-color-accent-wash)' }}>{n}</div>)}</Grid></Section>
      <Section title="Separators"><Stack gap={3}><Separator /><Separator variant="strong" /><SeparatorLabel>or continue with</SeparatorLabel></Stack></Section>
      <Section title="Spinner"><Row>{(['sm', 'md', 'lg', 'xl'] as const).map((s) => <Spinner key={s} size={s} />)}</Row></Section>
    </Container>
  ),
};
