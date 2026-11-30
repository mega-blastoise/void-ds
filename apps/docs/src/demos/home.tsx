import { Badge, Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, Progress, Stack, Switch, Text, ThemeScope } from '@void-ds/react';

const brands = [
  { id: 'signal', mode: 'light', label: 'Signal', note: 'Product UI' },
  { id: 'neon', mode: 'dark', label: 'Neon', note: 'Dashboards, after dark' },
  { id: 'editorial', mode: 'light', label: 'Editorial', note: 'Long-form reading' },
] as const;

export function Brands() {
  return (
    <div className="docs-brands">
      {brands.map((b) => (
        <ThemeScope key={b.id} brand={b.id} mode={b.mode} className="docs-brands__scope">
          <Card variant="elevated">
            <CardHeader>
              <div>
                <CardTitle>{b.label}</CardTitle>
                <CardDescription>{b.note}</CardDescription>
              </div>
              <Badge tone="success" variant="soft">AA</Badge>
            </CardHeader>
            <CardBody>
              <Stack gap={3}>
                <Text size="sm" tone="muted">Same components, same markup. Only sys tokens change.</Text>
                <Progress aria-label={`${b.label} progress`} value={64} />
                <label className="docs-row"><Switch defaultChecked aria-label={`${b.label} switch`} /><Text size="sm" asChild><span>Notifications</span></Text></label>
              </Stack>
            </CardBody>
            <CardFooter>
              <Button variant="secondary" size="sm">Preview</Button>
              <Button size="sm">Publish</Button>
            </CardFooter>
          </Card>
        </ThemeScope>
      ))}
    </div>
  );
}
