import { Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, Card, Grid, Heading, HomeIcon, Stack, Text } from '@void-ds/react';

const stats = [['Visitors', '12.4k'], ['Avg. read', '3m 20s'], ['Bounce rate', '41%']] as const;

export default function App() {
  return (
    <Stack gap={4}>
      <Breadcrumb size="sm">
        <BreadcrumbItem><BreadcrumbLink href="/" aria-label="Home"><HomeIcon /></BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbLink href="/projects">Projects</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbPage>Northwind</BreadcrumbPage></BreadcrumbItem>
      </Breadcrumb>
      <Stack direction="row" gap={4}>
        <Stack gap={1}>
          <Stack direction="row" gap={2}><Heading level={1} size={3}>Northwind</Heading><Badge tone="success" variant="soft">Live</Badge></Stack>
          <Text size="sm" tone="muted">42 pages · 12 members</Text>
        </Stack>
        <Stack direction="row" gap={2}>
          <Button variant="secondary">Share</Button>
          <Button>Publish</Button>
        </Stack>
      </Stack>
      <Grid cols={3} gap={3}>
        {stats.map(([label, value]) => (
          <Card key={label} size="sm"><Text size="sm" tone="muted">{label}</Text><Heading level={2} size={3}>{value}</Heading></Card>
        ))}
      </Grid>
    </Stack>
  );
}
