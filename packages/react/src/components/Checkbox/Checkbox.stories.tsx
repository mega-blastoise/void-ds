import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox, Choice, ChoiceDescription, ChoiceLabel, ChoiceText, Fieldset, FieldsetLegend, Radio, RadioGroup, Switch, type CheckboxProps } from '@void-ds/react';
import { Matrix, Row, forced } from '../../../stories/Matrix';

const meta = { title: 'T2 Forms/Checkbox, Radio & Switch', component: Checkbox } satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

const cbStates: [string, CheckboxProps][] = [['Unchecked', {}], ['Hover', forced.hover], ['Checked', { defaultChecked: true }], ['Indeterminate', { checked: 'indeterminate' }], ['Focus', { defaultChecked: true, ...forced.focus }], ['Invalid', { invalid: true }], ['Disabled', { disabled: true }], ['Disabled · checked', { disabled: true, defaultChecked: true }]];
export const States: Story = {
  render: () => (
    <Matrix
      cols={cbStates.map(([n]) => n)}
      rows={[
        ['Checkbox', cbStates.map(([n, p]) => <Checkbox aria-label={n} {...p} />)],
        ['Switch', cbStates.map(([n, p]) => (n === 'Indeterminate' ? '—' : <Switch aria-label={n} {...(p as object)} />))],
      ]}
    />
  ),
};
export const Radios: Story = {
  render: () => (
    <Row gap={48}>
      <RadioGroup aria-label="Format" defaultValue="swiss">
        <Choice><Radio value="swiss" /><ChoiceLabel>Swiss</ChoiceLabel></Choice>
        <Choice><Radio value="single" {...forced.hover} /><ChoiceLabel>Single elimination · hover</ChoiceLabel></Choice>
        <Choice><Radio value="rr" disabled /><ChoiceLabel>Round robin · disabled</ChoiceLabel></Choice>
      </RadioGroup>
      <Fieldset style={{ maxWidth: 380 }}>
        <FieldsetLegend>Event format</FieldsetLegend>
        <RadioGroup defaultValue="swiss" aria-label="Event format cards">
          <Choice variant="card"><Radio value="swiss" /><ChoiceText><ChoiceLabel>Swiss + top cut</ChoiceLabel><ChoiceDescription>Best for 16+ players.</ChoiceDescription></ChoiceText></Choice>
          <Choice variant="card"><Radio value="single" /><ChoiceText><ChoiceLabel>Single elimination</ChoiceLabel><ChoiceDescription>Fast. Good for league nights.</ChoiceDescription></ChoiceText></Choice>
        </RadioGroup>
      </Fieldset>
    </Row>
  ),
};
export const Choices: Story = {
  render: () => (
    <Fieldset style={{ maxWidth: 420 }}>
      <FieldsetLegend>Notifications</FieldsetLegend>
      <Choice><Checkbox defaultChecked /><ChoiceText><ChoiceLabel>Pairings posted</ChoiceLabel><ChoiceDescription>Get a push when the next round is up.</ChoiceDescription></ChoiceText></Choice>
      <Choice><Checkbox disabled /><ChoiceText><ChoiceLabel>SMS</ChoiceLabel><ChoiceDescription>Needs a verified phone number.</ChoiceDescription></ChoiceText></Choice>
      <Choice style={{ display: 'flex', justifyContent: 'space-between' }}><ChoiceText><ChoiceLabel>Show card images</ChoiceLabel><ChoiceDescription>Off saves data on venue Wi-Fi.</ChoiceDescription></ChoiceText><Switch defaultChecked /></Choice>
    </Fieldset>
  ),
};
