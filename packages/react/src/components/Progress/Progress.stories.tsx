import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, Avatar, AvatarGroup, Button, Progress, ProgressField, ScrollArea, Stack, Text, ThemeScope, ThemeSwitcher, VoidThemeProvider } from '@void-ds/react';
import { Row, Section } from '../../../stories/Matrix';

const meta = { title: 'T4 Feedback/Progress', component: ProgressField, args: { label: 'Progress' } } satisfies Meta<typeof ProgressField>;
export default meta;
type Story = StoryObj<typeof meta>;
/** loading (0%, 35%), complete (success tone), warning sm, indeterminate. */
export const Progresses: Story = {
  render: () => (
    <Stack gap={6} style={{ maxWidth: 480 }}>
      <ProgressField label="Importing deck list" value={0} />
      <ProgressField label="Syncing set data" value={35} hint="67 of 191 cards · about 20 seconds left" />
      <ProgressField label="Deck complete" value={60} max={60} valueText="60 / 60" tone="success" />
      <ProgressField label="Storage" value={70} tone="warning" size="sm" />
      <Progress aria-label="Indeterminate" value={null} />
    </Stack>
  ),
};
