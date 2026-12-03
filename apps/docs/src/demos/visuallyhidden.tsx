import { Button, Card, CardHeader, CardTitle, PencilIcon, VisuallyHidden } from '@void-ds/react';

/** Repeated "Edit" links get unique accessible names without visual clutter. */
export function RowActions() {
  return (
    <Card size="sm" style={{ maxWidth: 360 }}>
      <CardHeader>
        <CardTitle>Northwind</CardTitle>
        <Button variant="ghost" tone="neutral" size="sm"><PencilIcon />Edit<VisuallyHidden> Northwind</VisuallyHidden></Button>
      </CardHeader>
    </Card>
  );
}
