import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, Avatar, AvatarGroup, Button, Progress, ProgressField, ScrollArea, Stack, Text, ThemeScope, ThemeSwitcher, VoidThemeProvider } from '@void-ds/react';
import { Row, Section } from '../../../stories/Matrix';

const meta = { title: 'T4 Feedback/ThemeSwitcher', component: ThemeSwitcher } satisfies Meta<typeof ThemeSwitcher>;
export default meta;
type Story = StoryObj<typeof meta>;
/** VoidThemeProvider scoped to the story (target = this wrapper). Items show on/off; hover and focus them with the pointer/keyboard. */
export const ThemeSwitching: Story = {
  render: () => (
    <ThemeScope>
      <div id="theme-target" style={{ padding: 'var(--void-sys-space-4)', background: 'var(--void-sys-color-surface-0)', borderRadius: 8 }}>
        <VoidThemeProvider storageKey={null} defaultMode="dark" target={() => document.getElementById('theme-target')}>
          <Section title="Mode · brand"><Row><ThemeSwitcher /><ThemeSwitcher control="brand" /></Row></Section>
          <Text>Switch to see this panel re-theme.</Text>
        </VoidThemeProvider>
      </div>
    </ThemeScope>
  ),
};
