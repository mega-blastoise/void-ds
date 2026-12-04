import { Avatar, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, LogOutIcon, SettingsIcon, UnstyledButton } from '@void-ds/react';

/** An avatar that opens the account menu: a real button with a focus ring, and an accessible name. */
export function AvatarTrigger() {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <UnstyledButton shape="circle" aria-label="Account menu"><Avatar size="sm" tone="accent" fallback="AL" /></UnstyledButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem><SettingsIcon />Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem><LogOutIcon />Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
