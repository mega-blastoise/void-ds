import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, Avatar, AvatarGroup, Button, Progress, ProgressField, ScrollArea, Stack, Text, ThemeScope, ThemeSwitcher, VoidThemeProvider } from '@void-ds/react';
import { Row, Section } from '../../../stories/Matrix';

const meta = { title: 'T4 Feedback/Alert, Progress, Avatar, ScrollArea, Theme', component: Alert } satisfies Meta<typeof Alert>;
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
export const Avatars: Story = {
  render: () => (
    <Stack gap={6}>
      <Row>{(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Avatar key={s} size={s} fallback="NG" />)}</Row>
      <Row><Avatar fallback="LN" shape="square" tone="accent" /><Avatar fallback="JR" tone="info" status /><Avatar size="lg" fallback="KM" status="warning" statusLabel="Away" /></Row>
      <Row>{(['neutral', 'accent', 'info', 'success', 'warning', 'danger'] as const).map((t) => <Avatar key={t} tone={t} fallback={t.slice(0, 2).toUpperCase()} />)}</Row>
      <AvatarGroup><Avatar fallback="AB" tone="info" /><Avatar fallback="CD" tone="success" /><Avatar fallback="EF" tone="warning" /><Avatar fallback="+12" overflow /></AvatarGroup>
    </Stack>
  ),
};
export const ScrollAreas: Story = {
  render: () => <ScrollArea style={{ height: 144, maxWidth: 420 }}><div style={{ padding: 12 }}>{Array.from({ length: 12 }, (_, i) => <Text key={i} size="sm">{i + 1}. Gardevoir ex · Kirlia · Ralts · Scream Tail</Text>)}</div></ScrollArea>,
};
/** VoidThemeProvider scoped to the story (target = this wrapper) so it doesn't fight the toolbar. */
export const ThemeSwitching: Story = {
  render: () => (
    <ThemeScope>
      <div id="theme-target" style={{ padding: 16, background: 'var(--void-sys-color-surface-0)', borderRadius: 8 }}>
        <VoidThemeProvider storageKey={null} defaultMode="dark" target={() => document.getElementById('theme-target')}>
          <Section title="Mode · brand"><Row><ThemeSwitcher /><ThemeSwitcher control="brand" /></Row></Section>
          <Text>Switch to see this panel re-theme.</Text>
        </VoidThemeProvider>
      </div>
    </ThemeScope>
  ),
};
