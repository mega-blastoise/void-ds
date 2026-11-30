import { FolderIcon, Segmented, SegmentedItem, Stack, Tabs, TabsContent, TabsCount, TabsList, TabsTrigger, Text, UsersIcon, SettingsIcon } from '@void-ds/react';

export function Line() {
  return (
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
  );
}

export function Variants() {
  return (
    <Stack gap={6}>
      <Tabs defaultValue="all">
        <TabsList variant="pills" aria-label="Filter">
          <TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="drafts">Drafts</TabsTrigger><TabsTrigger value="published">Published</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="week">
        <TabsList variant="enclosed" aria-label="Range">
          <TabsTrigger value="day">Day</TabsTrigger><TabsTrigger value="week">Week</TabsTrigger><TabsTrigger value="month">Month</TabsTrigger>
        </TabsList>
      </Tabs>
      <Segmented aria-label="Density" defaultValue="comfortable">
        <SegmentedItem value="compact">Compact</SegmentedItem>
        <SegmentedItem value="comfortable">Comfortable</SegmentedItem>
        <SegmentedItem value="spacious">Spacious</SegmentedItem>
      </Segmented>
    </Stack>
  );
}
