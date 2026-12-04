import {
  AppShell, AppShellHeader, AppShellMain, AppShellSidebar, AppShellSidebarFooter, Avatar, Button, DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, FolderIcon, Heading, LogOutIcon, Nav, NavHeading, NavLink, NavLinkCount,
  PlusIcon, SettingsIcon, Text, UnstyledButton, UsersIcon,
} from '@void-ds/react';

/** Sidebar with Nav and the account menu, a header with the page's action, and main. height="auto" because it is embedded here; apps use the default (full viewport, sticky sidebar). */
export function Basic() {
  return (
    <AppShell height="auto" style={{ minHeight: 360 }}>
      <AppShellSidebar>
        <Nav orientation="vertical" aria-label="Workspace">
          <NavHeading>Workspace</NavHeading>
          <NavLink href="#basic" active><FolderIcon />Projects<NavLinkCount>24</NavLinkCount></NavLink>
          <NavLink href="#basic"><UsersIcon />Members</NavLink>
          <NavLink href="#basic"><SettingsIcon />Settings</NavLink>
        </Nav>
        <AppShellSidebarFooter>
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
        </AppShellSidebarFooter>
      </AppShellSidebar>
      <AppShellHeader>
        <Heading level={1} size={5}>Projects</Heading>
        <Button size="sm" style={{ marginInlineStart: 'auto' }}><PlusIcon />New project</Button>
      </AppShellHeader>
      <AppShellMain><Text tone="muted">Page content goes here.</Text></AppShellMain>
    </AppShell>
  );
}
