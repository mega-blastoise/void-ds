import { Alert, Button, Stack } from '@void-ds/react';

export function Tones() {
  return (
    <Stack gap={3}>
      <Alert tone="info" title="Scheduled maintenance">Publishing pauses Sunday 02:00–02:30 UTC.</Alert>
      <Alert tone="success" title="Changes published">Version 14 is live.</Alert>
      <Alert tone="warning" title="Storage almost full">You've used 92% of your plan.</Alert>
      <Alert tone="danger" title="Import failed">Line 14: unknown field “author_id”.</Alert>
    </Stack>
  );
}

export function Variants() {
  return (
    <Stack gap={3}>
      <Alert tone="danger" variant="surface" title="2 problems with this file"
        actions={<><Button variant="soft" tone="danger" size="sm">Fix automatically</Button><Button variant="ghost" tone="danger" size="sm">Dismiss</Button></>}>
        Two rows are missing a required column.
      </Alert>
      <Alert tone="info" variant="outline" icon={null}><b>Heads up:</b> the outline variant keeps the page background.</Alert>
      <Alert tone="warning" variant="bar">You have unsaved changes.</Alert>
    </Stack>
  );
}
