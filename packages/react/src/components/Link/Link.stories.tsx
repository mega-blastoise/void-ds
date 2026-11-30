import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code, Container, Eyebrow, Grid, Heading, Kbd, Link, Pre, Prose, Separator, SeparatorLabel, Spinner, Stack, Text } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/Link', component: Link } satisfies Meta<typeof Link>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Links: Story = {
  render: () => <Row gap={24}>{[{}, forced.hover, forced.focus].map((f, i) => <Link key={i} href="#" {...f}>Read the RFC</Link>)}{[{}, forced.hover].map((f, i) => <Link key={`q${i}`} variant="quiet" href="#" {...f}>View changelog</Link>)}</Row>,
};
