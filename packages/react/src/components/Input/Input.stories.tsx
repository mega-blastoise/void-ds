import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldCorner, FieldDescription, FieldError, FieldHint, FieldRow, Input, InputAddon, InputGroup, InputSlot, Kbd, Label, Stack, Textarea, type InputProps } from '@void-ds/react';
import { Matrix, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T2 Forms/Input', component: Input } satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;
const states: [string, InputProps][] = [['Placeholder', { placeholder: 'Search cards' }], ['Value', { defaultValue: 'Gardevoir ex' }], ['Hover', { defaultValue: 'Gardevoir ex', ...forced.hover }], ['Focus', { defaultValue: 'Gardevoir ex', ...forced.focus }], ['Invalid', { defaultValue: '12-ab', invalid: true }], ['Invalid · focus', { defaultValue: '12-ab', invalid: true, ...forced.focus }], ['Disabled', { defaultValue: 'Gardevoir ex', disabled: true }], ['Read-only', { defaultValue: 'DV-2026-0412', readOnly: true }]];


/** placeholder · value · hover · focus · invalid · invalid+focus · disabled · read-only, for Input and Textarea. */
export const InputStates: Story = {
  render: () => <Matrix cols={states.map(([n]) => n)} rows={[['Input', states.map(([n, p]) => <Input aria-label={n} {...p} />)], ['Textarea', states.map(([n, p]) => <Textarea aria-label={n} {...(p as object)} />)]]} />,
};

export const SizesAndGroups: Story = {
  render: () => (
    <Stack gap={6} style={{ maxWidth: 480 }}>
      <Section title="Sizes">{(['sm', 'md', 'lg'] as const).map((s) => <Input key={s} size={s} aria-label={s} placeholder={`Size ${s}`} />)}</Section>
      <Section title="InputGroup">
        <InputGroup><InputSlot>🔍</InputSlot><Input aria-label="Search" placeholder="Search cards" /><InputSlot side="end"><Kbd>⌘</Kbd><Kbd>K</Kbd></InputSlot></InputGroup>
        <InputGroup><InputAddon>https://</InputAddon><Input aria-label="URL" defaultValue="limitless.gg/decks/4412" /></InputGroup>
      </Section>
    </Stack>
  ),
};
