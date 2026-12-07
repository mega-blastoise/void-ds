import { useState } from 'react';
import { Alert, Button, Card, Container, Field, Heading, Input, Label, Separator, Stack, Text } from '@void-ds/react';

export default function App() {
  const [failed, setFailed] = useState(false);
  return (
    <Container size="sm">
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); setFailed(true); }}>
          <Stack gap={4}>
            <Stack gap={1}>
              <Heading level={1} size={3}>Sign in</Heading>
              <Text size="sm" tone="muted">Use your work email.</Text>
            </Stack>
            {failed && <Alert tone="danger" title="Email or password is incorrect">Check both and try again, or reset your password.</Alert>}
            <Field><Label>Email</Label><Input type="email" name="email" autoComplete="email" /></Field>
            <Field><Label>Password</Label><Input type="password" name="password" autoComplete="current-password" /></Field>
            <Button type="submit">Sign in</Button>
            <Separator />
            <Button variant="ghost" tone="neutral" type="button">Forgot password?</Button>
          </Stack>
        </form>
      </Card>
    </Container>
  );
}
