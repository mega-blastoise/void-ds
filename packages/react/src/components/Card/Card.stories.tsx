import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardMedia, CardTitle, ChevronRightIcon, Eyebrow, IconButton, MoreIcon, Text } from '@void-ds/react';
import { Row, forced } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/Card', component: Card } satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Slots: Story = {
  render: () => (
    <Card style={{ maxWidth: 420 }}>
      <CardHeader>
        <div><CardTitle>Gardevoir ex</CardTitle><CardDescription>Standard · 60 cards · updated 2h ago</CardDescription></div>
        <IconButton variant="ghost" tone="neutral" size="sm" aria-label="More"><MoreIcon /></IconButton>
      </CardHeader>
      <CardBody><Text size="sm">Psychic engine built around Kirlia draws.</Text><Row gap={8}><Badge tone="success">Legal</Badge><Badge>Psychic</Badge></Row></CardBody>
      <CardFooter><Button variant="secondary" size="sm">Duplicate</Button><Button size="sm">Open deck</Button></CardFooter>
    </Card>
  ),
};
export const Variants: Story = {
  render: () => (
    <Row gap={24}>
      {(['default', 'outline', 'subtle', 'elevated'] as const).map((v) => (
        <Card key={v} variant={v} style={{ width: 220 }}><Eyebrow>{v}</Eyebrow><Text size="sm">Card body.</Text></Card>
      ))}
      <Card variant="elevated" style={{ width: 280 }}>
        <CardMedia><div style={{ aspectRatio: '16/7', background: 'linear-gradient(120deg, var(--void-sys-color-accent), var(--void-sys-color-secondary))' }} /></CardMedia>
        <CardHeader><div><Eyebrow>Post · 8 min</Eyebrow><CardTitle>Why the cascade is the API</CardTitle></div></CardHeader>
      </Card>
    </Row>
  ),
};
export const Interactive: Story = {
  render: () => (
    <Row gap={24}>
      {[{}, forced.hover, forced.focus].map((f, i) => (
        <Card key={i} interactive asChild style={{ width: 260 }}><a href="#deck" {...f}><CardHeader><div><Eyebrow>Deck · Expanded</Eyebrow><CardTitle>Lost Box</CardTitle><CardDescription>60 cards</CardDescription></div><ChevronRightIcon /></CardHeader></a></Card>
      ))}
    </Row>
  ),
};
