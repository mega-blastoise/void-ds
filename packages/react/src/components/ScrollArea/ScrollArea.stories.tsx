import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, Avatar, AvatarGroup, Button, Progress, ProgressField, ScrollArea, Stack, Text, ThemeScope, ThemeSwitcher, VoidThemeProvider } from '@void-ds/react';
import { Row, Section } from '../../../stories/Matrix';

const meta = { title: 'T4 Feedback/ScrollArea', component: ScrollArea } satisfies Meta<typeof ScrollArea>;
export default meta;
type Story = StoryObj<typeof meta>;
/** Default scroll area; the scrollbar thumb darkens on hover. */
export const ScrollAreas: Story = {
  render: () => <ScrollArea type="always" style={{ height: 144, maxWidth: 420 }}><div style={{ padding: 'var(--void-sys-space-3)' }}>{Array.from({ length: 12 }, (_, i) => <Text key={i} size="sm">{i + 1}. Gardevoir ex · Kirlia · Ralts · Scream Tail</Text>)}</div></ScrollArea>,
};
