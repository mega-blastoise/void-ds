import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code, Container, Eyebrow, Grid, Heading, Kbd, Link, Pre, Prose, Separator, SeparatorLabel, Spinner, Stack, Text } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/Typography & layout', component: Heading } satisfies Meta<typeof Heading>;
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
export const Links: Story = {
  render: () => <Row gap={24}>{[{}, forced.hover, forced.focus].map((f, i) => <Link key={i} href="#" {...f}>Read the RFC</Link>)}{[{}, forced.hover].map((f, i) => <Link key={`q${i}`} variant="quiet" href="#" {...f}>View changelog</Link>)}</Row>,
};
export const ProseArticle: Story = {
  render: () => (
    <Prose asChild>
      <article>
        <Eyebrow>Design systems · 6 min read</Eyebrow>
        <h1>The cascade is the API</h1>
        <p data-lead="">Brands, modes and states resolve through CSS variables.</p>
        <p>Components read public variables like <code>--void-button-bg</code>; brands override <a href="#">semantic roles</a>.</p>
        <h2>Why variables</h2>
        <ul><li>Unlayered consumer CSS wins.</li><li>States write private vars.</li></ul>
        <blockquote><p>A design system is a set of decisions you make once.</p><cite>SPEC §1</cite></blockquote>
      </article>
    </Prose>
  ),
};
export const Layout: Story = {
  render: () => (
    <Container size="sm">
      <Section title="Stack · Grid"><Grid cols={3} gap={2}>{[1, 2, 3, 4, 5, 6].map((n) => <div key={n} style={{ padding: 12, background: 'var(--void-sys-color-accent-wash)' }}>{n}</div>)}</Grid></Section>
      <Section title="Separators"><Stack gap={3}><Separator /><Separator variant="strong" /><SeparatorLabel>or continue with</SeparatorLabel></Stack></Section>
      <Section title="Spinner"><Row>{(['sm', 'md', 'lg', 'xl'] as const).map((s) => <Spinner key={s} size={s} />)}</Row></Section>
    </Container>
  ),
};
