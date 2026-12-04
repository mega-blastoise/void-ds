import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Text, UnstyledButton } from '@void-ds/react';
import { Matrix, forced } from '../../../stories/Matrix';

const meta = { title: 'T1 Foundations/UnstyledButton', component: UnstyledButton } satisfies Meta<typeof UnstyledButton>;
export default meta;
type Story = StoryObj<typeof meta>;

/** default, focus (forced ring) and disabled, as a circle avatar trigger and as a text block. */
export const States: Story = {
  render: () => (
    <Matrix
      cols={['default', 'focus', 'disabled']}
      rows={[
        ['circle', [{}, forced.focus, { disabled: true }].map((p, i) => <UnstyledButton key={i} shape="circle" aria-label="Account" {...p}><Avatar size="sm" tone="accent" fallback="AL" /></UnstyledButton>)],
        ['default', [{}, forced.focus, { disabled: true }].map((p, i) => <UnstyledButton key={i} {...p}><Avatar size="xs" fallback="AL" /><Text size="sm">Ada Lovelace</Text></UnstyledButton>)],
      ]}
    />
  ),
};

export const AvatarTrigger: Story = {
  render: () => (
    <div style={{ height: 160 }}>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild><UnstyledButton shape="circle" aria-label="Account"><Avatar size="sm" tone="accent" fallback="AL" /></UnstyledButton></DropdownMenuTrigger>
        <DropdownMenuContent align="start"><DropdownMenuItem>Settings</DropdownMenuItem><DropdownMenuItem>Sign out</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
};
