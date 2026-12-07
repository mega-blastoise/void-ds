import { Badge, Button, Card, CardHeader, CardTitle, Container, Progress, Stack, Text } from '@void-ds/react';

const files = [
  { name: 'report.pdf', value: 100, status: 'Done', tone: 'success' },
  { name: 'photos.zip', value: 45, status: 'Uploading', tone: 'info' },
  { name: 'video.mp4', value: 70, status: 'Failed', tone: 'danger' },
] as const;

export default function App() {
  return (
    <Container size="sm">
      <Card>
        <CardHeader><CardTitle>Uploads</CardTitle></CardHeader>
        <Stack gap={4}>
          {files.map((f) => (
            <Stack key={f.name} gap={2}>
              <Stack direction="row" gap={2}>
                <Text size="sm" tone="strong">{f.name}</Text>
                <Badge tone={f.tone} variant="soft">{f.status}</Badge>
                {f.status === 'Failed' && <Button size="xs" variant="secondary">Retry</Button>}
              </Stack>
              <Progress aria-label={`${f.name} upload`} value={f.value} tone={f.tone} size="sm" />
            </Stack>
          ))}
        </Stack>
      </Card>
    </Container>
  );
}
