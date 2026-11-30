import { FolderIcon, Nav, NavHeading, NavLink, NavLinkCount, SearchIcon, UsersIcon } from '@void-ds/react';

export function Horizontal() {
  return (
    <Nav aria-label="Primary">
      <NavLink href="#horizontal">Projects</NavLink>
      <NavLink href="#horizontal" active>Activity</NavLink>
      <NavLink href="#horizontal">Members</NavLink>
      <NavLink href="#horizontal">Settings</NavLink>
    </Nav>
  );
}

export function Vertical() {
  return (
    <Nav orientation="vertical" aria-label="Sidebar" style={{ width: 240 }}>
      <NavHeading>Library</NavHeading>
      <NavLink href="#vertical" active><FolderIcon />Projects<NavLinkCount>24</NavLinkCount></NavLink>
      <NavLink href="#vertical"><SearchIcon />Search</NavLink>
      <NavHeading>Team</NavHeading>
      <NavLink href="#vertical"><UsersIcon />Members</NavLink>
    </Nav>
  );
}
