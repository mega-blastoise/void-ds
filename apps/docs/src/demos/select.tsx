import { Field, Label, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, Stack } from '@void-ds/react';

function Options() {
  return (
    <SelectContent>
      <SelectGroup>
        <SelectLabel>Common</SelectLabel>
        <SelectItem value="markdown">Markdown</SelectItem>
        <SelectItem value="html">HTML</SelectItem>
      </SelectGroup>
      <SelectSeparator />
      <SelectGroup>
        <SelectLabel>Data</SelectLabel>
        <SelectItem value="json">JSON</SelectItem>
        <SelectItem value="csv" disabled>CSV (coming soon)</SelectItem>
      </SelectGroup>
    </SelectContent>
  );
}

export function Basic() {
  return (
    <Stack gap={4} style={{ maxWidth: 320 }}>
      <Field>
        <Label>Export format</Label>
        <Select defaultValue="markdown"><SelectTrigger /><Options /></Select>
      </Field>
      <Field invalid>
        <Label>Fallback format</Label>
        <Select><SelectTrigger placeholder="Choose a format" invalid /><Options /></Select>
      </Field>
    </Stack>
  );
}
