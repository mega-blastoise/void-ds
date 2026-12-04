import { Button, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle, FolderIcon, PlusIcon, SearchIcon, Stack } from '@void-ds/react';

/** First use: say what will appear here, and offer the one action that creates it. */
export function FirstUse() {
  return (
    <EmptyState variant="dashed">
      <EmptyStateIcon><FolderIcon /></EmptyStateIcon>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>Projects group your pages, members and settings. Create one to get started.</EmptyStateDescription>
      <EmptyStateActions><Button><PlusIcon />New project</Button></EmptyStateActions>
    </EmptyState>
  );
}

/** No results: say what was searched for and offer to clear the filters. No create button. */
export function NoResults() {
  return (
    <EmptyState variant="surface">
      <EmptyStateIcon><SearchIcon /></EmptyStateIcon>
      <EmptyStateTitle>No results for “acme”</EmptyStateTitle>
      <EmptyStateDescription>Check the spelling, or clear the filters to see every project.</EmptyStateDescription>
      <EmptyStateActions><Button variant="secondary">Clear filters</Button></EmptyStateActions>
    </EmptyState>
  );
}

/** sm sits inside a panel or table; lg fills a page. */
export function Sizes() {
  return (
    <Stack gap={6}>
      <EmptyState size="sm" variant="dashed">
        <EmptyStateTitle level={4}>No members invited</EmptyStateTitle>
        <EmptyStateActions><Button size="sm" variant="secondary">Invite members</Button></EmptyStateActions>
      </EmptyState>
      <EmptyState size="lg">
        <EmptyStateIcon><FolderIcon /></EmptyStateIcon>
        <EmptyStateTitle level={2}>Your workspace is empty</EmptyStateTitle>
        <EmptyStateDescription>Import pages from another tool, or start with a blank project.</EmptyStateDescription>
        <EmptyStateActions><Button variant="secondary">Import pages</Button><Button>New project</Button></EmptyStateActions>
      </EmptyState>
    </Stack>
  );
}
