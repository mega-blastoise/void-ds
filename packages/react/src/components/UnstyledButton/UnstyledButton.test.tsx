import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../test/axe';
import { UnstyledButton } from '.';
import { Avatar } from '../Avatar';

describe('UnstyledButton', () => {
  test('a real button: type="button", shape, block, disabled', async () => {
    const { container } = render(
      <form>
        <UnstyledButton shape="circle" aria-label="Account"><Avatar fallback="AL" /></UnstyledButton>
        <UnstyledButton block disabled>Row</UnstyledButton>
      </form>,
    );
    const account = screen.getByRole('button', { name: 'Account' });
    expect(account.getAttribute('type')).toBe('button');
    expect(account.className).toBe('void-unstyled-button');
    expect(account.dataset.shape).toBe('circle');
    const row = screen.getByRole('button', { name: 'Row' }) as HTMLButtonElement;
    expect(row.disabled).toBe(true);
    expect(row.dataset.block).toBe('');
    await expectNoAxeViolations(container);
  });
});
