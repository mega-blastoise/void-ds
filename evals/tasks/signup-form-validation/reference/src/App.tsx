import { useState, type SyntheticEvent } from 'react';
import { Alert, Button, Checkbox, Choice, ChoiceLabel, Container, Field, FieldError, FieldHint, Heading, Input, Label, Stack } from '@void-ds/react';

export default function App() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    if (!String(data.get('name') ?? '').trim()) next.name = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(String(data.get('email') ?? ''))) next.email = 'Enter an email like name@company.com.';
    if (String(data.get('password') ?? '').length < 12) next.password = 'Use at least 12 characters.';
    if (!data.get('terms')) next.terms = 'Agree to the terms to create an account.';
    setErrors(next);
  };
  const count = Object.keys(errors).length;
  return (
    <Container size="sm">
      <form onSubmit={submit} noValidate>
        <Stack gap={4}>
          <Heading level={1} size={3}>Create your account</Heading>
          {count > 0 && <Alert tone="danger" title={`Fix ${count} ${count === 1 ? 'problem' : 'problems'} to continue`} />}
          <Field invalid={!!errors.name} required>
            <Label>Full name</Label>
            <Input name="name" autoComplete="name" />
            {errors.name && <FieldError>{errors.name}</FieldError>}
          </Field>
          <Field invalid={!!errors.email} required>
            <Label>Work email</Label>
            <Input name="email" type="email" autoComplete="email" />
            {errors.email && <FieldError>{errors.email}</FieldError>}
          </Field>
          <Field invalid={!!errors.password} required>
            <Label>Password</Label>
            <Input name="password" type="password" autoComplete="new-password" />
            {errors.password ? <FieldError>{errors.password}</FieldError> : <FieldHint>At least 12 characters.</FieldHint>}
          </Field>
          <Field invalid={!!errors.terms}>
            <Choice><Checkbox name="terms" /><ChoiceLabel>I agree to the terms</ChoiceLabel></Choice>
            {errors.terms && <FieldError>{errors.terms}</FieldError>}
          </Field>
          <Button type="submit">Create account</Button>
        </Stack>
      </form>
    </Container>
  );
}
