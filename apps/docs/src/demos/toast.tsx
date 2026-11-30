import { Button, ToastAction, ToastProvider, useToast } from '@void-ds/react';

function Buttons() {
  const toast = useToast();
  return (
    <div className="docs-row">
      <Button onClick={() => toast({ tone: 'success', title: 'Changes published', description: 'Version 14 is live.', actions: <ToastAction altText="Undo publish">Undo</ToastAction> })}>
        Publish
      </Button>
      <Button variant="secondary" onClick={() => toast({ tone: 'danger', title: 'Import failed', description: 'Line 14: unknown field “author_id”.' })}>
        Fail an import
      </Button>
      <Button variant="ghost" tone="neutral" onClick={() => toast({ variant: 'inverted', title: 'Link copied', icon: null })}>
        Copy link
      </Button>
    </div>
  );
}

export function Toasts() {
  return (
    <ToastProvider>
      <Buttons />
    </ToastProvider>
  );
}
