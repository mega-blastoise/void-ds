import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../test/axe';
import { AppShell, AppShellHeader, AppShellMain, AppShellSidebar } from '.';
import { Nav, NavLink } from '../Nav';

describe('AppShell', () => {
  test('landmarks and layout attributes', async () => {
    const { container } = render(
      <AppShell sidebar="end" height="auto">
        <AppShellSidebar aria-label="Sidebar"><Nav orientation="vertical" aria-label="Workspace"><NavLink href="#p" active>Projects</NavLink></Nav></AppShellSidebar>
        <AppShellHeader>Projects</AppShellHeader>
        <AppShellMain><h1>Projects</h1></AppShellMain>
      </AppShell>,
    );
    expect((container.firstElementChild as HTMLElement).dataset).toMatchObject({ sidebar: 'end', height: 'auto' });
    expect(screen.getByRole('main').id).toBe('main');
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toBeDefined();
    expect(screen.getByRole('banner')).toBeDefined();
    await expectNoAxeViolations(container);
  });
});
