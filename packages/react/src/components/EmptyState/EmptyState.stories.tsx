import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle, FolderIcon, PlusIcon, SearchIcon, Stack } from '@void-ds/react';

const meta = { title: 'T2 Data/EmptyState', component: EmptyState } satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

/** first-use: what will appear here, and the one action that creates it. */
export const FirstUse: Story = {
  render: () => (
    <EmptyState>
      <EmptyStateIcon><FolderIcon /></EmptyStateIcon>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>Projects group your pages, members and settings. Create one to get started.</EmptyStateDescription>
      <EmptyStateActions><Button><PlusIcon />New project</Button></EmptyStateActions>
    </EmptyState>
  ),
};

/** no-results: say what was searched; offer to clear filters, not to create. */
export const NoResults: Story = {
  render: () => (
    <EmptyState variant="surface">
      <EmptyStateIcon><SearchIcon /></EmptyStateIcon>
      <EmptyStateTitle>No results for “acme”</EmptyStateTitle>
      <EmptyStateDescription>Check the spelling, or clear the filters to see every project.</EmptyStateDescription>
      <EmptyStateActions><Button variant="secondary">Clear filters</Button></EmptyStateActions>
    </EmptyState>
  ),
};

/** small (inside a panel), dashed, and lg. */
export const Sizes: Story = {
  render: () => (
    <Stack gap={6}>
      <EmptyState size="sm" variant="dashed"><EmptyStateTitle level={4}>No members invited</EmptyStateTitle><EmptyStateActions><Button size="sm" variant="secondary">Invite members</Button></EmptyStateActions></EmptyState>
      <EmptyState size="lg"><EmptyStateIcon><FolderIcon /></EmptyStateIcon><EmptyStateTitle level={2}>Your workspace is empty</EmptyStateTitle><EmptyStateDescription>Import pages from another tool, or start with a blank project.</EmptyStateDescription><EmptyStateActions><Button variant="secondary">Import pages</Button><Button>New project</Button></EmptyStateActions></EmptyState>
    </Stack>
  ),
};
