import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, CheckIcon, type BadgeProps, type Tone } from '@void-ds/react';
import { Matrix, Row, Section } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/Badge', component: Badge, args: { children: 'Legal', tone: 'success' } } satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};

const tones: [string, Tone | undefined][] = [['Neutral', undefined], ['Accent', 'accent'], ['Info', 'info'], ['Success', 'success'], ['Warning', 'warning'], ['Danger', 'danger']];
const variants: BadgeProps['variant'][] = ['surface', 'soft', 'solid', 'outline', 'dot'];
export const VariantsByTone: Story = {
  render: () => <Matrix cols={tones.map(([n]) => n)} rows={variants.map((v) => [v!, tones.map(([n, t]) => <Badge variant={v} tone={t}>{n}</Badge>)])} />,
};
export const SizesShapes: Story = {
  render: () => <Section title="sm · md · lg · pill · icon"><Row><Badge size="sm" tone="accent">sm</Badge><Badge tone="accent">md</Badge><Badge size="lg" tone="accent">lg</Badge><Badge shape="pill" tone="success"><CheckIcon />Verified</Badge><Badge variant="dot" tone="success" shape="pill">Online</Badge></Row></Section>,
};
