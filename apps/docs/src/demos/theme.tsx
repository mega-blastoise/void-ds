import { Badge, Button, Card, CardDescription, CardHeader, CardTitle, Grid, Stack, ThemeScope, ThemeSwitcher, useVoidTheme, VoidThemeProvider } from '@void-ds/react';
import { useRef } from 'react';

function Current() {
  const { brand, mode, resolvedMode } = useVoidTheme();
  return <Badge variant="outline">{brand} · {mode === 'system' ? `system (${resolvedMode})` : mode}</Badge>;
}

/** A provider that themes one element (target) and doesn't persist, so it can't fight the site's own switcher. */
export function Switchers() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <VoidThemeProvider storageKey={null} defaultMode="light" target={() => box.current}>
      <div ref={box} style={{ padding: 'var(--void-sys-space-4)', borderRadius: 12, background: 'var(--void-sys-color-surface-1)', color: 'var(--void-sys-color-text)' }}>
        <Stack gap={4}>
          <div className="docs-row"><ThemeSwitcher control="brand" /><ThemeSwitcher control="mode" /></div>
          <div className="docs-row"><Current /><Button size="sm">Primary</Button><Button size="sm" variant="secondary">Secondary</Button></div>
        </Stack>
      </div>
    </VoidThemeProvider>
  );
}

export function Scopes() {
  return (
    <Grid cols={3} gap={3}>
      {(['signal', 'neon', 'editorial'] as const).map((brand) => (
        <ThemeScope key={brand} brand={brand} mode="dark" style={{ background: 'var(--void-sys-color-surface-0)', padding: 'var(--void-sys-space-3)', borderRadius: 12 }}>
          <Card size="sm">
            <CardHeader><div><CardTitle>{brand}</CardTitle><CardDescription>dark scope</CardDescription></div></CardHeader>
            <Button size="sm">Action</Button>
          </Card>
        </ThemeScope>
      ))}
    </Grid>
  );
}
