import { beforeAll, describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger } from '.';
import { Field, Label } from '../Field';
import { ThemeScope } from '../../lib/theme-scope';

beforeAll(() => {
  // happy-dom gaps Radix Select touches
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.releasePointerCapture ??= () => {};
});

describe('Select', () => {
  test('placeholder, keyboard selection, value', async () => {
    render(
      <Field>
        <Label>Format</Label>
        <Select>
          <SelectTrigger placeholder="Choose a format" />
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Formats</SelectLabel>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="expanded">Expanded</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Format' });
    expect(trigger.hasAttribute('data-placeholder')).toBe(true);
    expect(trigger.textContent).toContain('Choose a format');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const options = await screen.findAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['Standard', 'Expanded']);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(trigger.textContent).toContain('Expanded');
    expect(trigger.hasAttribute('data-placeholder')).toBe(false);
  });

  test('portalled content carries the nearest ThemeScope brand and mode', async () => {
    render(
      <ThemeScope brand="editorial" mode="light">
        <Select defaultOpen>
          <SelectTrigger aria-label="Format" placeholder="Pick" />
          <SelectContent><SelectItem value="a">A</SelectItem></SelectContent>
        </Select>
      </ThemeScope>,
    );
    const listbox = await screen.findByRole('listbox');
    expect(listbox.closest('[data-void-brand]')?.getAttribute('data-void-brand')).toBe('editorial');
    expect(listbox.closest('.void-select-content')?.getAttribute('data-void-mode')).toBe('light');
  });
});
