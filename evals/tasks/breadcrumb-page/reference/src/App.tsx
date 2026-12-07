import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Container, Heading, Link, Stack, Text } from '@void-ds/react';

export default function App() {
  return (
    <Container size="md">
      <Stack gap={4}>
        <Breadcrumb>
          <BreadcrumbItem><BreadcrumbLink href="/docs">Docs</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbLink href="/docs/security">Security</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbLink href="/docs/security/api-keys">API keys</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbPage>Rotate an API key</BreadcrumbPage></BreadcrumbItem>
        </Breadcrumb>
        <Heading level={1} size={2}>Rotate an API key</Heading>
        <Text>Create the new key first, deploy it, then revoke the old one so nothing breaks in between.</Text>
        <Text size="sm"><Link href="/docs/security/api-keys">Back to API keys</Link></Text>
      </Stack>
    </Container>
  );
}
