import { Field, FieldCorner, FieldDescription, FieldError, FieldHint, FieldRow, Input, InputAddon, InputGroup, InputSlot, Kbd, Label, SearchIcon, Stack, Textarea } from '@void-ds/react';

export function Anatomy() {
  return (
    <Stack gap={6} style={{ maxWidth: 420 }}>
      <Field>
        <Label>Project name</Label>
        <Input defaultValue="Northwind" />
        <FieldHint>Shown on your public profile.</FieldHint>
      </Field>
      <Field>
        <FieldRow><Label>Description</Label><FieldCorner>Optional</FieldCorner></FieldRow>
        <FieldDescription>A sentence or two about the project.</FieldDescription>
        <Textarea placeholder="We're building…" />
      </Field>
      <Field invalid required>
        <Label>Slug</Label>
        <Input defaultValue="North Wind!" />
        <FieldError>Use lowercase letters, numbers and dashes.</FieldError>
      </Field>
    </Stack>
  );
}

export function Groups() {
  return (
    <Stack gap={4} style={{ maxWidth: 420 }}>
      <InputGroup>
        <InputSlot><SearchIcon /></InputSlot>
        <Input aria-label="Search" placeholder="Search docs" />
        <InputSlot side="end"><Kbd>⌘</Kbd><Kbd>K</Kbd></InputSlot>
      </InputGroup>
      <InputGroup>
        <InputAddon>https://</InputAddon>
        <Input aria-label="Website" defaultValue="northwind.example" />
      </InputGroup>
      <Input size="sm" aria-label="Small" placeholder="Small" />
      <Input size="lg" aria-label="Large" placeholder="Large" />
    </Stack>
  );
}
