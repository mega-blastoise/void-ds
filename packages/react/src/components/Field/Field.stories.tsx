import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldCorner, FieldDescription, FieldError, FieldHint, FieldRow, Input, InputAddon, InputGroup, InputSlot, Kbd, Label, Stack, Textarea, type InputProps } from '@void-ds/react';
import { Matrix, Section, forced } from '../../../stories/Matrix';

const meta = { title: 'T2 Forms/Field', component: Field } satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Anatomy: Story = {
  render: () => (
    <Stack gap={6} style={{ maxWidth: 420 }}>
      <Field><Label>Deck name</Label><Input defaultValue="Gardevoir ex" /><FieldHint>Shown on your public profile.</FieldHint></Field>
      <Field>
        <FieldRow><Label>Description</Label><FieldCorner>Optional</FieldCorner></FieldRow>
        <FieldDescription>A sentence or two about how the deck plays.</FieldDescription>
        <Textarea placeholder="Turn 1 Kirlia, then…" />
      </Field>
      <Field invalid required><Label>Player ID</Label><Input defaultValue="12-ab" /><FieldError>Player IDs are 7 digits, e.g. 1234567.</FieldError></Field>
      <Field disabled><Label>Store (disabled)</Label><Input defaultValue="Portland Games" /><FieldHint>Set by the organiser.</FieldHint></Field>
    </Stack>
  ),
};

