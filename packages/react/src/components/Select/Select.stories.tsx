import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Field, Label, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, Stack } from '@void-ds/react';
import { forced } from '../../../stories/Matrix';

const meta = { title: 'T2 Forms/Select', component: SelectTrigger } satisfies Meta<typeof SelectTrigger>;
export default meta;
type Story = StoryObj<typeof meta>;

const Items = () => (
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Formats</SelectLabel>
      <SelectItem value="standard">Standard</SelectItem>
      <SelectItem value="expanded">Expanded</SelectItem>
      <SelectItem value="unlimited">Unlimited</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectItem value="glc" disabled>GLC (coming soon)</SelectItem>
  </SelectContent>
);

export const TriggerStates: Story = {
  render: () => (
    <Stack gap={3} style={{ maxWidth: 360 }}>
      <Select><SelectTrigger aria-label="Placeholder" placeholder="Choose a format" /><Items /></Select>
      <Select defaultValue="standard"><SelectTrigger aria-label="Value" /><Items /></Select>
      <Select defaultValue="standard"><SelectTrigger aria-label="Hover" {...forced.hover} /><Items /></Select>
      <Select defaultValue="standard"><SelectTrigger aria-label="Focus" {...forced.focus} /><Items /></Select>
      <Select><SelectTrigger aria-label="Invalid" placeholder="Choose a format" invalid /><Items /></Select>
      <Select defaultValue="standard" disabled><SelectTrigger aria-label="Disabled" /><Items /></Select>
    </Stack>
  ),
};

/** Opens with the keyboard, picks an option, closes (Radix Select). */
export const KeyboardSelect: Story = {
  render: () => (
    <Field style={{ maxWidth: 360 }}><Label>Format</Label><Select><SelectTrigger placeholder="Choose a format" /><Items /></Select></Field>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('combobox', { name: 'Format' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole('listbox')).toBeVisible();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(trigger).toHaveTextContent('Expanded');
  },
};

/** Open with the checked item (accent check) and the next item highlighted via the keyboard. */
export const OpenItemCheckedAndHighlighted: Story = {
  render: () => <div style={{ height: 300 }}><Select defaultOpen defaultValue="expanded"><SelectTrigger aria-label="Format" style={{ maxWidth: 360 }} /><Items /></Select></div>,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await body.findByRole('listbox');
    await userEvent.keyboard('{ArrowDown}');
  },
};
