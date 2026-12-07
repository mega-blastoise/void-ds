import { Container, FolderIcon, Heading, SettingsIcon, Stack, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger, Text, UsersIcon } from '@void-ds/react';

export default function App() {
  return (
    <Container size="md">
      <Stack gap={4}>
        <Heading level={1} size={3}>Northwind</Heading>
        <Tabs defaultValue="overview">
          <TabsList aria-label="Project">
            <TabsTrigger value="overview"><FolderIcon />Overview</TabsTrigger>
            <TabsTrigger value="members"><UsersIcon />Members<TabsCount>12</TabsCount></TabsTrigger>
            <TabsTrigger value="settings"><SettingsIcon />Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview"><Text size="sm">42 pages, last published today.</Text></TabsContent>
          <TabsContent value="members"><Text size="sm">12 people can edit this project.</Text></TabsContent>
          <TabsContent value="settings"><Text size="sm">Visibility, domains and integrations.</Text></TabsContent>
        </Tabs>
      </Stack>
    </Container>
  );
}
