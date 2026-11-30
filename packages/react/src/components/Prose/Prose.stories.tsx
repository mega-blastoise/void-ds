import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code, Container, Eyebrow, Grid, Heading, Kbd, Link, Pre, Prose, Separator, SeparatorLabel, Spinner, Stack, Text } from '@void-ds/react';
import { Row, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/Prose', component: Prose } satisfies Meta<typeof Prose>;
export default meta;
type Story = StoryObj<typeof meta>;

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
