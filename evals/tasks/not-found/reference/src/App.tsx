import { Button, Container, Eyebrow, Heading, Stack, Text } from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <Stack gap={4}>
        <Eyebrow>Error 404</Eyebrow>
        <Heading level={1} size={2}>We can’t find that page</Heading>
        <Text tone="muted">It may have been moved or deleted. Check the address, or go back to your projects.</Text>
        <Stack direction="row" gap={3}>
          <Button asChild><a href="/projects">Go to projects</a></Button>
          <Button asChild variant="secondary"><a href="/support">Contact support</a></Button>
        </Stack>
      </Stack>
    </Container>
  );
}
