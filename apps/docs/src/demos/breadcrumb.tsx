import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, HomeIcon, Stack } from '@void-ds/react';

export function Trails() {
  return (
    <Stack gap={4}>
      <Breadcrumb>
        <BreadcrumbItem><BreadcrumbLink href="#trails">Projects</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbLink href="#trails">Northwind</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbPage>Settings</BreadcrumbPage></BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb aria-label="Collapsed">
        <BreadcrumbItem><BreadcrumbLink href="#trails" aria-label="Home"><HomeIcon /></BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbLink href="#trails">Guides</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbPage>Theming a subtree</BreadcrumbPage></BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb aria-label="Slash" separator="slash" size="sm">
        <BreadcrumbItem><BreadcrumbLink href="#trails">blog</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbPage>the-cascade-is-the-api</BreadcrumbPage></BreadcrumbItem>
      </Breadcrumb>
      <Breadcrumb aria-label="Contained" variant="contained">
        <BreadcrumbItem><BreadcrumbLink href="#trails">Releases</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbPage>v1.4.0</BreadcrumbPage></BreadcrumbItem>
      </Breadcrumb>
    </Stack>
  );
}
