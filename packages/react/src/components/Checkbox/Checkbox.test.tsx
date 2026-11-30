import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoAxeViolations } from '../../../test/axe';
import { Checkbox, Choice, ChoiceLabel, ChoiceText, Radio, RadioGroup } from '.';
import { Switch } from '../Switch';

describe('Checkbox / Radio / Switch', () => {
  test('Checkbox toggles via its Choice label and reports data-state', async () => {
    const { container } = render(<Choice><Checkbox /><ChoiceText><ChoiceLabel>Standard legal</ChoiceLabel></ChoiceText></Choice>);
    const box = screen.getByRole('checkbox', { name: 'Standard legal' });
    expect(box.dataset.state).toBe('unchecked');
    await userEvent.click(screen.getByText('Standard legal'));
    expect(box.dataset.state).toBe('checked');
    expect(box.getAttribute('aria-checked')).toBe('true');
    await expectNoAxeViolations(container);
  });

  test('indeterminate is mixed', () => {
    render(<Checkbox checked="indeterminate" aria-label="All" />);
    const box = screen.getByRole('checkbox', { name: 'All' });
    expect(box.dataset.state).toBe('indeterminate');
    expect(box.getAttribute('aria-checked')).toBe('mixed');
  });

  test('RadioGroup moves selection with arrow keys', async () => {
    const { container } = render(
      <RadioGroup aria-label="Format" defaultValue="swiss">
        <Choice><Radio value="swiss" /><ChoiceLabel>Swiss</ChoiceLabel></Choice>
        <Choice><Radio value="single" /><ChoiceLabel>Single elimination</ChoiceLabel></Choice>
      </RadioGroup>,
    );
    const [swiss, single] = screen.getAllByRole('radio');
    expect(swiss!.dataset.state).toBe('checked');
    swiss!.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(single!);
    await userEvent.keyboard(' ');
    expect(single!.dataset.state).toBe('checked');
    expect(swiss!.dataset.state).toBe('unchecked');
    expect(container.querySelector('.void-radio-group')).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  test('Switch has role switch and a thumb', async () => {
    render(<Switch aria-label="Show images" size="sm" />);
    const sw = screen.getByRole('switch', { name: 'Show images' });
    expect(sw.dataset.size).toBe('sm');
    expect(sw.querySelector('.void-switch__thumb')).not.toBeNull();
    await userEvent.click(sw);
    expect(sw.dataset.state).toBe('checked');
  });
});
