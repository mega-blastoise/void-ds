import type { Meta, StoryObj } from '@storybook/react-vite';
import { Choice, ChoiceDescription, ChoiceLabel, ChoiceText, Switch } from '@void-ds/react';
import { Matrix, forced } from '../../../stories/Matrix';

const meta = { title: 'T2 Forms/Switch', component: Switch, args: { 'aria-label': 'Show images' } } satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
/** off · hover · on · focus · disabled (off/on) · sizes. */
export const States: Story = {
  render: () => (
    <Matrix
      cols={['Off', 'Hover', 'On', 'Focus', 'Disabled off', 'Disabled on', 'sm', 'lg']}
      rows={[['Switch', [
        <Switch aria-label="Off" />, <Switch aria-label="Hover" {...forced.hover} />, <Switch aria-label="On" defaultChecked />, <Switch aria-label="Focus" defaultChecked {...forced.focus} />,
        <Switch aria-label="Disabled off" disabled />, <Switch aria-label="Disabled on" disabled defaultChecked />, <Switch aria-label="Small" size="sm" defaultChecked />, <Switch aria-label="Large" size="lg" defaultChecked />,
      ]]]}
    />
  ),
};
export const WithLabel: Story = {
  render: () => <Choice style={{ display: 'flex', justifyContent: 'space-between', maxWidth: 420 }}><ChoiceText><ChoiceLabel>Show card images</ChoiceLabel><ChoiceDescription>Off saves data on venue Wi-Fi.</ChoiceDescription></ChoiceText><Switch defaultChecked /></Choice>,
};
