import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, Avatar, AvatarGroup, Button, Progress, ProgressField, ScrollArea, Stack, Text, ThemeScope, ThemeSwitcher, VoidThemeProvider } from '@void-ds/react';
import { Row, Section } from '../../../stories/Matrix';

const meta = { title: 'T4 Feedback/Alert', component: Alert } satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

const tones = [[undefined, 'Neutral', 'Default alert with no tone.'], ['info', 'New set data', 'Surging Sparks is now searchable.'], ['success', 'Deck is legal', '60 cards, all Standard legal.'], ['warning', 'Rotation ahead', '3 cards leave Standard in April.'], ['danger', 'Illegal list', '5 copies of Iono (max 4).']] as const;
export const Alerts: Story = {
  render: () => (
    <Row gap={32}>
      <Stack gap={3} style={{ width: 420 }}>{tones.map(([t, title, body]) => <Alert key={title} tone={t} title={title}>{body}</Alert>)}</Stack>
      <Stack gap={3} style={{ width: 420 }}>
        <Alert tone="danger" variant="surface" title="2 problems with this list" actions={<><Button variant="soft" tone="danger" size="sm">Fix automatically</Button><Button variant="ghost" tone="danger" size="sm">Dismiss</Button></>}><ul><li>5 copies of Iono (max 4)</li><li>Radiant Greninja limited to 1 Radiant</li></ul></Alert>
        <Alert tone="info" variant="outline" icon={null}><b>Heads up:</b> the outline variant keeps the page background.</Alert>
        <Alert tone="warning" variant="bar">You have unsaved changes.</Alert>
      </Stack>
    </Row>
  ),
};
