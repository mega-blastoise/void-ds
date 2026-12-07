import { Avatar, Card, CardHeader, CardTitle, Container, Separator, Stack, Text } from '@void-ds/react';

const events = [
  { who: 'Ada Lovelace', initials: 'AL', what: 'published “Pricing”', when: '2 minutes ago' },
  { who: 'Grace Hopper', initials: 'GH', what: 'commented on “Roadmap”', when: '1 hour ago' },
  { who: 'Alan Turing', initials: 'AT', what: 'invited 3 people', when: 'Yesterday' },
];

export default function App() {
  return (
    <Container size="sm">
      <Card>
        <CardHeader><CardTitle>Recent activity</CardTitle></CardHeader>
        <Stack gap={3}>
          {events.map((e, i) => (
            <Stack key={e.who} gap={3}>
              {i > 0 && <Separator />}
              <Stack direction="row" gap={3}>
                <Avatar size="sm" fallback={e.initials} />
                <Stack gap={1}>
                  <Text size="sm"><Text asChild tone="strong"><span>{e.who}</span></Text> {e.what}</Text>
                  <Text size="xs" tone="muted">{e.when}</Text>
                </Stack>
              </Stack>
            </Stack>
          ))}
        </Stack>
      </Card>
    </Container>
  );
}
