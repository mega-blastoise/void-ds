import {
  AppShell, AppShellHeader, AppShellMain, AppShellSidebar, Avatar, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger, FolderIcon, Heading, LogOutIcon, Nav, NavHeading, NavLink, NavLinkCount, PlusIcon,
  SettingsIcon, Text, UnstyledButton, UsersIcon,
} from '@void-ds/react';

export default function App() {
  return (
    <AppShell>
      <AppShellSidebar>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <UnstyledButton block><Avatar size="xs" tone="accent" fallback="AL" /><Text size="sm">Ada Lovelace</Text></UnstyledButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem><SettingsIcon />Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem><LogOutIcon />Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Nav orientation="vertical" aria-label="Workspace">
          <NavHeading>Workspace</NavHeading>
          <NavLink href="/projects" active><FolderIcon />Projects<NavLinkCount>24</NavLinkCount></NavLink>
          <NavLink href="/members"><UsersIcon />Members</NavLink>
          <NavLink href="/settings"><SettingsIcon />Settings</NavLink>
        </Nav>
      </AppShellSidebar>
      <AppShellHeader>
        <Heading level={1} size={5}>Projects</Heading>
        <Button size="sm"><PlusIcon />New project</Button>
      </AppShellHeader>
      <AppShellMain><Text size="sm" tone="muted">Your projects appear here.</Text></AppShellMain>
    </AppShell>
  );
}
