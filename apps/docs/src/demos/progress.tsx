import { Progress, ProgressField, Spinner, Stack, Text } from '@void-ds/react';

export function Fields() {
  return (
    <Stack gap={6} style={{ maxWidth: 480 }}>
      <ProgressField label="Uploading assets" value={35} hint="67 of 191 files · about 20 seconds left" />
      <ProgressField label="Checks complete" value={60} max={60} valueText="60 / 60" tone="success" />
      <ProgressField label="Storage" value={92} tone="warning" size="sm" />
      <Progress aria-label="Waiting for the server" value={null} />
    </Stack>
  );
}

export function Spinners() {
  return (
    <div className="docs-row" style={{ gap: 'var(--void-sys-space-6)' }}>
      {(['sm', 'md', 'lg', 'xl'] as const).map((s) => <Spinner key={s} size={s} />)}
      <span style={{ color: 'var(--void-sys-color-accent)' }}><Spinner size="xl" label="Loading projects" /></span>
      <Text size="sm" tone="muted" asChild>
        <span style={{ display: 'inline-flex', gap: 'var(--void-sys-space-2)', alignItems: 'center' }}><Spinner size="sm" aria-hidden="true" />Syncing…</span>
      </Text>
    </div>
  );
}
