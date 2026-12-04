import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../test/axe';
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from '.';
import { Button } from '../Button';
import { FolderIcon } from '../../icons';

describe('EmptyState', () => {
  test('heading level, decorative icon, variant and size', async () => {
    const { container } = render(
      <EmptyState variant="dashed" size="sm">
        <EmptyStateIcon><FolderIcon /></EmptyStateIcon>
        <EmptyStateTitle level={2}>No projects yet</EmptyStateTitle>
        <EmptyStateDescription>Create one to get started.</EmptyStateDescription>
        <EmptyStateActions><Button>New project</Button></EmptyStateActions>
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'No projects yet' }).className).toBe('void-empty-state__title');
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset).toMatchObject({ variant: 'dashed', size: 'sm' });
    expect(container.querySelector('.void-empty-state__icon')!.getAttribute('aria-hidden')).toBe('true');
    await expectNoAxeViolations(container);
  });
});
