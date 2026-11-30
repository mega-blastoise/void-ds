import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { expectNoAxeViolations } from '../../../test/axe';
import { Field, FieldDescription, FieldError, FieldHint, Label } from '.';
import { Input, Textarea } from '../Input';

describe('Field', () => {
  test('wires label, description and hint to the control', async () => {
    const { container } = render(
      <Field required>
        <Label>Deck name</Label>
        <FieldDescription>Shown on your profile.</FieldDescription>
        <Input defaultValue="Gardevoir ex" />
        <FieldHint>Max 40 characters.</FieldHint>
        <FieldError>Required.</FieldError>
      </Field>,
    );
    const input = screen.getByLabelText('Deck name');
    expect(input.getAttribute('required')).not.toBeNull();
    const described = input.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent);
    expect(described).toEqual(['Shown on your profile.', 'Max 40 characters.']);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(container.querySelector('.void-field__error')).toBeNull();
    await expectNoAxeViolations(container);
  });

  test('invalid shows the error, links it, and marks the control invalid', async () => {
    const { container } = render(
      <Field invalid>
        <Label>Player ID</Label>
        <Textarea defaultValue="12-ab" />
        <FieldError>Player IDs are 7 digits.</FieldError>
      </Field>,
    );
    const control = screen.getByLabelText('Player ID');
    expect(control.getAttribute('aria-invalid')).toBe('true');
    const err = document.getElementById(control.getAttribute('aria-describedby')!)!;
    expect(err.textContent).toBe('Player IDs are 7 digits.');
    expect(err.getAttribute('aria-live')).toBe('polite');
    await expectNoAxeViolations(container);
  });

  test('controlId names the control; explicit control props win over context', () => {
    render(<Field disabled controlId="mine"><Label>Name</Label><Input disabled={false} /></Field>);
    const input = screen.getByLabelText('Name');
    expect(input.id).toBe('mine');
    expect((input as HTMLInputElement).disabled).toBe(false);
  });
});
