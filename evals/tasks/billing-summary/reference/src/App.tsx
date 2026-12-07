import { Badge, Button, Card, CardFooter, CardHeader, CardTitle, Container, Separator, Stack, Text } from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <Card>
        <CardHeader><CardTitle>Billing</CardTitle><Badge variant="soft">Pro</Badge></CardHeader>
        <Stack gap={3}>
          <Stack direction="row" gap={2}><Text size="sm" tone="muted">12 members × $12</Text><Text size="sm" tone="strong">$144 / month</Text></Stack>
          <Separator />
          <Text size="sm">Next charge on 1 January to Visa ending 4242.</Text>
        </Stack>
        <CardFooter>
          <Button variant="secondary">Update card</Button>
          <Button>Change plan</Button>
        </CardFooter>
      </Card>
    </Container>
  );
}
