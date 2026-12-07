import { Button, Card, Container, Field, Heading, Input, Label, Stack, Text, ThemeScope } from '@void-ds/react';

export default function App() {
  return (
    <ThemeScope brand="editorial" mode="dark">
      <Container size="sm">
        <Card>
          <form onSubmit={(e) => e.preventDefault()}>
            <Stack gap={4}>
              <Stack gap={1}>
                <Heading level={1} size={3}>Log in</Heading>
                <Text size="sm" tone="muted">Welcome back.</Text>
              </Stack>
              <Field><Label>Email</Label><Input type="email" name="email" autoComplete="email" /></Field>
              <Field><Label>Password</Label><Input type="password" name="password" autoComplete="current-password" /></Field>
              <Button type="submit">Log in</Button>
            </Stack>
          </form>
        </Card>
      </Container>
    </ThemeScope>
  );
}
