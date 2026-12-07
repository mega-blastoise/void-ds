import { Avatar, Container, Eyebrow, Heading, Prose, Stack, Text } from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <article>
        <Stack gap={4}>
          <Eyebrow>Essay · 8 min read</Eyebrow>
          <Heading level={1} size={2}>The cascade is the API</Heading>
          <Stack direction="row" gap={2}><Avatar size="sm" fallback="AL" /><Text size="sm" tone="muted">Ada Lovelace · 30 Nov 2026</Text></Stack>
          <Prose>
            <p data-lead="">Every component is a class, a few data attributes and some public custom properties.</p>
            <p>Your rules are unlayered, so they beat the library’s layered ones without <code>!important</code>.</p>
            <p>That single fact removes most of the specificity fights a design system usually starts.</p>
            <blockquote><p>Tokens are the contract; components are a consequence.</p></blockquote>
          </Prose>
        </Stack>
      </article>
    </Container>
  );
}
