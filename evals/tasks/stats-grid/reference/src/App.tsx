import { Badge, Card, Container, Grid, Heading, Text } from '@void-ds/react';

const stats = [
  { label: 'Revenue', value: '$48.2k', change: '+12%', tone: 'success' },
  { label: 'New customers', value: '312', change: '+4%', tone: 'success' },
  { label: 'Churn', value: '2.1%', change: '+0.3 pts', tone: 'danger' },
  { label: 'Support tickets', value: '87', change: '−9%', tone: 'success' },
] as const;

export default function App() {
  return (
    <Container size="lg">
      <Heading level={1} size={3}>This month</Heading>
      <Grid cols={4} gap={4}>
        {stats.map((s) => (
          <Card key={s.label} size="sm">
            <Text size="sm" tone="muted">{s.label}</Text>
            <Heading level={2} size={3}>{s.value}</Heading>
            <Badge tone={s.tone} variant="soft">{s.change}</Badge>
          </Card>
        ))}
      </Grid>
    </Container>
  );
}
