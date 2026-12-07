import { Alert, Button, Container, Stack, ToastAction, ToastProvider, useToast } from '@void-ds/react';

function Page() {
  const toast = useToast();
  return (
    <Stack gap={4}>
      <Alert tone="warning" title="3 pages have broken links">Fix them before publishing; they’re listed in Checks.</Alert>
      <Stack direction="row" gap={3}>
        <Button onClick={() => toast({ tone: 'success', title: 'Page archived', actions: <ToastAction altText="Undo archive">Undo</ToastAction> })}>Archive page</Button>
      </Stack>
    </Stack>
  );
}

export default function App() {
  return <ToastProvider><Container size="md"><Page /></Container></ToastProvider>;
}
