import { Grid, Text } from '@void-ds/react';

/** Each swatch is just var(--void-sys-color-*): switch brand or mode in the header and they all follow. */
function Swatch({ role, fg }: { role: string; fg?: string }) {
  return (
    <div className="docs-swatch">
      <div className="docs-swatch__chip" style={{ background: `var(--void-sys-color-${role})`, color: fg ? `var(--void-sys-color-${fg})` : undefined }}>{fg ? 'Aa' : null}</div>
      <Text size="xs" tone="muted" asChild><code>{role}</code></Text>
    </div>
  );
}

export function Surfaces() {
  return (
    <Grid cols="auto" gap={3}>
      {['surface-0', 'surface-1', 'surface-2', 'surface-3', 'surface-raised', 'surface-overlay', 'field', 'surface-selected'].map((r) => <Swatch key={r} role={r} fg="text" />)}
    </Grid>
  );
}

export function TextAndLines() {
  return (
    <Grid cols="auto" gap={3}>
      {['text-strong', 'text', 'text-muted', 'text-subtle', 'border-strong', 'border', 'border-subtle', 'hairline'].map((r) => <Swatch key={r} role={r} />)}
    </Grid>
  );
}

export function Accent() {
  return (
    <Grid cols="auto" gap={3}>
      <Swatch role="accent" fg="accent-fg" /><Swatch role="accent-hover" fg="accent-fg" /><Swatch role="accent-muted" fg="accent" />
      <Swatch role="accent-wash" fg="accent" /><Swatch role="secondary" fg="secondary-fg" /><Swatch role="focus" />
    </Grid>
  );
}

const tones = ['info', 'success', 'warning', 'danger'] as const;
export function StatusTones() {
  return (
    <Grid cols={4} gap={3}>
      {tones.flatMap((t) => [<Swatch key={t} role={t} fg={`${t}-on`} />])}
      {tones.map((t) => <Swatch key={`${t}-wash`} role={`${t}-wash`} fg={`${t}-fg`} />)}
    </Grid>
  );
}
