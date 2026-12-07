import { Avatar, Badge, Button, Card, CardFooter, Container, Heading, Stack, Text } from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <Card>
        <Stack direction="row" gap={3}>
          <Avatar size="lg" tone="info" fallback="GH" status="success" statusLabel="Online" />
          <Stack gap={1}>
            <Stack direction="row" gap={2}><Heading level={1} size={5}>Grace Hopper</Heading><Badge tone="info" variant="soft">Admin</Badge></Stack>
            <Text size="sm" tone="muted">grace@northwind.example</Text>
          </Stack>
        </Stack>
        <CardFooter>
          <Button variant="secondary">Edit role</Button>
          <Button>Message</Button>
        </CardFooter>
      </Card>
    </Container>
  );
}
