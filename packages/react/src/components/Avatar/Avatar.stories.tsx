import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, Avatar, AvatarGroup, Button, Progress, ProgressField, ScrollArea, Stack, Text, ThemeScope, ThemeSwitcher, VoidThemeProvider } from '@void-ds/react';
import { Row, Section } from '../../../stories/Matrix';

const meta = { title: 'T4 Feedback/Avatar', component: Avatar } satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;
const IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%233a86ff'/%3E%3Cstop offset='1' stop-color='%23ff006e'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='40' height='40' fill='url(%23g)'/%3E%3C/svg%3E";
/** Sizes; image, square, status; fallback tones; group with overflow. */
export const Avatars: Story = {
  render: () => (
    <Stack gap={6}>
      <Row>{(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Avatar key={s} size={s} fallback="NG" />)}</Row>
      <Row><Avatar src={IMAGE} alt="Nick" fallback="NG" /><Avatar fallback="LN" shape="square" tone="accent" /><Avatar fallback="JR" tone="info" status /><Avatar size="lg" fallback="KM" status="warning" statusLabel="Away" /></Row>
      <Row>{(['neutral', 'accent', 'info', 'success', 'warning', 'danger'] as const).map((t) => <Avatar key={t} tone={t} fallback={t.slice(0, 2).toUpperCase()} />)}</Row>
      <AvatarGroup><Avatar fallback="AB" tone="info" /><Avatar fallback="CD" tone="success" /><Avatar fallback="EF" tone="warning" /><Avatar fallback="+12" overflow /></AvatarGroup>
    </Stack>
  ),
};
