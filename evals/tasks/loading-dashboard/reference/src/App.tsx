import { Card, CardBody, CardHeader, CardTitle, Container, ProgressField, Skeleton, Stack, VisuallyHidden } from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <Stack gap={6}>
        <Card aria-busy="true">
          <CardHeader><CardTitle>Members</CardTitle></CardHeader>
          <CardBody>
            <VisuallyHidden>Loading members</VisuallyHidden>
            <Stack gap={3}>
              {[0, 1, 2].map((i) => (
                <Stack key={i} direction="row" gap={3}>
                  <Skeleton shape="circle" width="2rem" />
                  <Stack gap={1}><Skeleton width="10rem" /><Skeleton width="6rem" /></Stack>
                </Stack>
              ))}
            </Stack>
          </CardBody>
        </Card>
        <ProgressField label="Importing pages" value={64} hint="27 of 42 pages" />
      </Stack>
    </Container>
  );
}
