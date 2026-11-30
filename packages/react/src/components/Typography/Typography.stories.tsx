import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code, Container, Eyebrow, Grid, Heading, Kbd, Link, Pre, Prose, Separator, SeparatorLabel, Spinner, Stack, Text } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/Typography', component: Heading } satisfies Meta<typeof Heading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Type: Story = {
  render: () => (
    <Stack gap={3}>
      {([1, 2, 3, 4, 5, 6] as const).map((l) => <Heading key={l} level={l}>Heading {l}: the cascade is the API</Heading>)}
      <Eyebrow>Section eyebrow · 4 min read</Eyebrow>
      <Text size="lg">Lead paragraph.</Text>
      <Text>Body copy with <Code>--void-sys-color-accent</Code>, a <Link href="#">link</Link> and <Kbd>⌘</Kbd> <Kbd>K</Kbd>.</Text>
      {(['strong', 'muted', 'subtle'] as const).map((t) => <Text key={t} tone={t}>Text tone {t}</Text>)}
      <Pre>{'.void-button:hover {\n  --_void-button-bg: var(--void-button-bg-hover);\n}'}</Pre>
    </Stack>
  ),
};
