import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../test/axe';
import { Skeleton, SkeletonText } from '.';

describe('Skeleton', () => {
  test('shapes, sizes as variables, hidden from assistive tech', async () => {
    const { container } = render(<div aria-busy="true"><Skeleton shape="rect" width="10rem" height="4rem" /><SkeletonText lines={2} /></div>);
    const rect = container.querySelector('.void-skeleton[data-shape="rect"]') as HTMLElement;
    expect(rect.getAttribute('aria-hidden')).toBe('true');
    expect(rect.style.getPropertyValue('--void-skeleton-width')).toBe('10rem');
    expect(rect.style.getPropertyValue('--void-skeleton-height')).toBe('4rem');
    expect(container.querySelectorAll('.void-skeleton-text > .void-skeleton')).toHaveLength(2);
    await expectNoAxeViolations(container);
  });

  test('wraps content while loading, renders it when loaded', () => {
    const { rerender, container } = render(<Skeleton loading><span>Ada</span></Skeleton>);
    expect(container.querySelector('.void-skeleton[data-wrap]')).not.toBeNull();
    rerender(<Skeleton loading={false}><span>Ada</span></Skeleton>);
    expect(container.querySelector('.void-skeleton')).toBeNull();
    expect(screen.getByText('Ada')).toBeDefined();
  });
});
