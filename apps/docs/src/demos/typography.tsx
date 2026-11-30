import { Code, Eyebrow, Heading, Kbd, Stack, Text } from '@void-ds/react';

export function Headings() {
  return (
    <Stack gap={2}>
      <Eyebrow>Eyebrow</Eyebrow>
      <Heading level={1}>Heading 1</Heading>
      <Heading level={2}>Heading 2</Heading>
      <Heading level={3}>Heading 3</Heading>
      <Heading level={4}>Heading 4</Heading>
    </Stack>
  );
}

export function TextTones() {
  return (
    <Stack gap={2}>
      <Text size="lg" tone="strong">Large, strong: the one line you must read.</Text>
      <Text>Default body text at the comfortable reading size.</Text>
      <Text size="sm" tone="muted">Muted small text for secondary detail.</Text>
      <Text size="xs" tone="subtle">Subtle extra-small text for metadata.</Text>
    </Stack>
  );
}

export function Inline() {
  return (
    <Text>
      Import <Code>@void-ds/css</Code> once, then press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search.
    </Text>
  );
}
