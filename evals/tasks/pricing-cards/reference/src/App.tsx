import { Badge, Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, Container, Grid, Heading, Text } from '@void-ds/react';

const plans = [
  { name: 'Free', price: '$0', detail: 'Up to 3 projects.', action: 'Start free', popular: false },
  { name: 'Pro', price: '$12', detail: 'Per member a month. Unlimited projects.', action: 'Choose Pro', popular: true },
  { name: 'Enterprise', price: 'Custom', detail: 'SSO and audit logs.', action: 'Contact sales', popular: false },
];

export default function App() {
  return (
    <Container size="lg">
      <Heading level={1} size={2}>Pricing</Heading>
      <Grid cols={3} gap={4}>
        {plans.map((p) => (
          <Card key={p.name} variant={p.popular ? 'elevated' : 'default'}>
            <CardHeader>
              <div><CardTitle>{p.name}</CardTitle><CardDescription>{p.detail}</CardDescription></div>
              {p.popular && <Badge variant="solid">Most popular</Badge>}
            </CardHeader>
            <CardBody><Text size="lg">{p.price}</Text></CardBody>
            <CardFooter><Button variant={p.popular ? 'solid' : 'secondary'}>{p.action}</Button></CardFooter>
          </Card>
        ))}
      </Grid>
    </Container>
  );
}
