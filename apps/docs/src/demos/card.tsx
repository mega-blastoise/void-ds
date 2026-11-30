import { Badge, Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardMedia, CardTitle, Eyebrow, Grid, IconButton, MoreIcon, Text } from '@void-ds/react';

export function Slots() {
  return (
    <Card style={{ maxWidth: 420 }}>
      <CardHeader>
        <div>
          <CardTitle>Quarterly report</CardTitle>
          <CardDescription>Draft · edited 2 hours ago</CardDescription>
        </div>
        <IconButton variant="ghost" tone="neutral" size="sm" aria-label="More"><MoreIcon /></IconButton>
      </CardHeader>
      <CardBody>
        <Text size="sm">Revenue, retention and the three bets for next quarter.</Text>
        <div className="docs-row"><Badge tone="warning" variant="soft">In review</Badge><Badge>Finance</Badge></div>
      </CardBody>
      <CardFooter>
        <Button variant="secondary" size="sm">Duplicate</Button>
        <Button size="sm">Open</Button>
      </CardFooter>
    </Card>
  );
}

export function Variants() {
  return (
    <Grid cols={4} gap={3}>
      {(['default', 'outline', 'subtle', 'elevated'] as const).map((v) => (
        <Card key={v} variant={v} size="sm"><Eyebrow>{v}</Eyebrow><Text size="sm">Card body.</Text></Card>
      ))}
    </Grid>
  );
}

export function Interactive() {
  return (
    <Grid cols={2} gap={4} style={{ maxWidth: 560 }}>
      <Card interactive asChild>
        <a href="#interactive">
          <CardHeader><div><Eyebrow>Guide · 6 min</Eyebrow><CardTitle>Theming a subtree</CardTitle></div></CardHeader>
        </a>
      </Card>
      <Card interactive variant="elevated" asChild>
        <a href="#interactive">
          <CardMedia><div style={{ aspectRatio: '16 / 6', background: 'linear-gradient(120deg, var(--void-sys-color-accent), var(--void-sys-color-secondary))' }} /></CardMedia>
          <CardHeader><div><Eyebrow>Post</Eyebrow><CardTitle>Why the cascade is the API</CardTitle></div></CardHeader>
        </a>
      </Card>
    </Grid>
  );
}
