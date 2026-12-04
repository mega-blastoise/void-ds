import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AppShell, AppShellHeader, AppShellMain, AppShellSidebar, AppShellSidebarFooter, Avatar, Button, DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuTrigger, FolderIcon, Heading, Nav, NavHeading, NavLink, SettingsIcon, Text, ThemeSwitcher, UnstyledButton, UsersIcon,
} from '@void-ds/react';

const meta = { title: 'T4 Navigation/AppShell', component: AppShell, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

function Sidebar() {
  return (
    <AppShellSidebar>
      <Nav orientation="vertical" aria-label="Workspace">
        <NavHeading>Workspace</NavHeading>
        <NavLink href="#projects" active><FolderIcon />Projects</NavLink>
        <NavLink href="#members"><UsersIcon />Members</NavLink>
        <NavLink href="#settings"><SettingsIcon />Settings</NavLink>
      </Nav>
      <AppShellSidebarFooter>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild><UnstyledButton block><Avatar size="xs" tone="accent" fallback="AL" /><Text size="sm">Ada Lovelace</Text></UnstyledButton></DropdownMenuTrigger>
          <DropdownMenuContent align="start"><DropdownMenuItem>Settings</DropdownMenuItem><DropdownMenuItem>Sign out</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
      </AppShellSidebarFooter>
    </AppShellSidebar>
  );
}

/** sidebar-start with a header bar. */
export const Basic: Story = {
  render: () => (
    <AppShell height="auto" style={{ minHeight: 420 }}>
      <Sidebar />
      <AppShellHeader><Heading level={1} size={5}>Projects</Heading><Button size="sm" style={{ marginInlineStart: 'auto' }}>New project</Button><ThemeSwitcher /></AppShellHeader>
      <AppShellMain><Text tone="muted">Page content goes here.</Text></AppShellMain>
    </AppShell>
  ),
};

/** sidebar-end, no header. */
export const SidebarEnd: Story = {
  render: () => (
    <AppShell sidebar="end" height="auto" style={{ minHeight: 320 }}>
      <Sidebar />
      <AppShellMain><Heading level={1} size={4}>Projects</Heading></AppShellMain>
    </AppShell>
  ),
};

/** narrow: under 40rem the sidebar stacks above main. */
export const Narrow: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <AppShell height="auto">
        <Sidebar />
        <AppShellMain><Heading level={1} size={4}>Projects</Heading></AppShellMain>
      </AppShell>
    </div>
  ),
};
