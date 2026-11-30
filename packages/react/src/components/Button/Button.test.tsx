import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { expectNoAxeViolations } from '../../../test/axe';
import { Button, ButtonGroup, IconButton } from '.';

describe('Button', () => {
  test('maps props to data attributes, omitting defaults', () => {
    render(<Button variant="secondary" tone="danger" size="sm" shape="pill">Go</Button>);
    const b = screen.getByRole('button', { name: 'Go' });
    expect(b.className).toBe('void-button');
    expect(b.dataset).toMatchObject({ variant: 'secondary', tone: 'danger', size: 'sm', shape: 'pill' });
    render(<Button variant="solid" size="md">Default</Button>);
    const d = screen.getByRole('button', { name: 'Default' });
    expect(d.hasAttribute('data-variant')).toBe(false);
    expect(d.hasAttribute('data-size')).toBe(false);
  });

  test('is open by default: spreads props, merges className, forwards ref, defaults type="button"', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref} className="promo" data-testid="x" aria-describedby="hint">Save</Button>);
    const b = screen.getByTestId('x');
    expect(ref.current).toBe(b as HTMLButtonElement);
    expect(b.className).toBe('void-button promo');
    expect(b.getAttribute('type')).toBe('button');
    expect(b.getAttribute('aria-describedby')).toBe('hint');
  });

  test('asChild renders the child element with button styling', () => {
    render(<Button asChild variant="ghost"><a href="/decks">Decks</a></Button>);
    const a = screen.getByRole('link', { name: 'Decks' });
    expect(a.className).toBe('void-button');
    expect(a.dataset.variant).toBe('ghost');
    expect(a.hasAttribute('type')).toBe(false);
  });

  test('loading keeps the label for width, sets aria-busy and blocks clicks', async () => {
    let clicks = 0;
    render(<Button loading onClick={() => clicks++}>Save deck</Button>);
    const b = screen.getByRole('button', { name: 'Save deck' });
    expect(b.getAttribute('aria-busy')).toBe('true');
    expect(b.hasAttribute('data-loading')).toBe(true);
    expect(b.querySelector('.void-spinner')?.getAttribute('aria-hidden')).toBe('true');
    await userEvent.click(b);
    expect(clicks).toBe(0);
  });

  test('IconButton is square and labelled; ButtonGroup is a group', async () => {
    const { container } = render(
      <ButtonGroup aria-label="View"><Button variant="secondary">Years</Button><IconButton aria-label="More" variant="ghost">…</IconButton></ButtonGroup>,
    );
    expect(screen.getByRole('group', { name: 'View' }).className).toBe('void-button-group');
    expect(screen.getByRole('button', { name: 'More' }).hasAttribute('data-icon-only')).toBe(true);
    await expectNoAxeViolations(container);
  });
});
