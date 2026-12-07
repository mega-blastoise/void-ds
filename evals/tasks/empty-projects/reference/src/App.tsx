import { Button, Container, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle, FolderIcon, PlusIcon } from '@void-ds/react';

export default function App() {
  return (
    <Container size="md">
      <EmptyState variant="dashed">
        <EmptyStateIcon><FolderIcon /></EmptyStateIcon>
        <EmptyStateTitle>No projects yet</EmptyStateTitle>
        <EmptyStateDescription>Projects group your pages, members and settings. Create one to get started.</EmptyStateDescription>
        <EmptyStateActions><Button><PlusIcon />New project</Button></EmptyStateActions>
      </EmptyState>
    </Container>
  );
}
