import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ArrowRightIcon, Button, ButtonGroup, IconButton, MoreIcon, PlusIcon, type ButtonProps } from '@void-ds/react';
import { Matrix, Row, Section, forced } from '../../../stories/Matrix';

const meta = {
  title: 'T1 Foundations/Button',
  component: Button,
  args: { children: 'Save deck' },
  argTypes: {
    variant: { control: 'select', options: ['solid', 'secondary', 'soft', 'outline', 'ghost', 'plain', 'danger'] },
    tone: { control: 'select', options: [undefined, 'accent', 'neutral', 'info', 'success', 'warning', 'danger'] },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const rows: [string, ButtonProps][] = [
  ['Solid', {}], ['Secondary', { variant: 'secondary' }], ['Soft', { variant: 'soft' }], ['Outline', { variant: 'outline' }],
  ['Ghost · neutral', { variant: 'ghost', tone: 'neutral' }], ['Ghost', { variant: 'ghost' }], ['Plain', { variant: 'plain' }],
  ['Solid · neutral', { tone: 'neutral' }], ['Danger', { variant: 'danger' }], ['Soft · danger', { variant: 'soft', tone: 'danger' }],
];

/** Every variant × state (hover/focus/active forced). */
export const States: Story = {
  render: () => (
    <Matrix
      cols={['Default', 'Hover', 'Focus', 'Active', 'Disabled', 'Loading']}
      rows={rows.map(([name, p]) => [name, [
        <Button {...p}>Action</Button>,
        <Button {...p} {...forced.hover}>Action</Button>,
        <Button {...p} {...forced.focus}>Action</Button>,
        <Button {...p} {...forced.active}>Action</Button>,
        <Button {...p} disabled>Action</Button>,
        <Button {...p} loading>Action</Button>,
      ]])}
    />
  ),
};

export const SizesIconsGroups: Story = {
  render: () => (
    <>
      <Section title="Sizes"><Row>{(['xs', 'sm', 'md', 'lg'] as const).map((s) => <Button key={s} size={s}>Button</Button>)}</Row></Section>
      <Section title="Icons · pill"><Row><Button><PlusIcon />New deck</Button><Button variant="secondary">Continue<ArrowRightIcon /></Button><Button variant="soft" shape="pill"><PlusIcon />Follow</Button></Row></Section>
      <Section title="IconButton"><Row>{(['xs', 'sm', 'md', 'lg'] as const).map((s) => <IconButton key={s} size={s} variant="ghost" tone="neutral" aria-label="More"><MoreIcon /></IconButton>)}</Row></Section>
      <Section title="ButtonGroup"><ButtonGroup aria-label="Range"><Button variant="secondary">Years</Button><Button variant="secondary">Months</Button><Button variant="secondary">Days</Button></ButtonGroup></Section>
    </>
  ),
};

/** Keyboard: Enter and Space activate; loading blocks activation. */
export const Keyboard: Story = {
  args: { children: 'Press me', onClick: fn() },
  play: async ({ canvasElement, args }) => {
    const btn = within(canvasElement).getByRole('button', { name: 'Press me' });
    await userEvent.tab();
    await expect(btn).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};
