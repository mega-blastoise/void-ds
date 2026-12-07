import { Alert, Button } from '@void-ds/react';

export default function App() {
  return (
    <main>
      <Alert tone="warning" title="Your plan expires in 3 days" actions={<Button size="sm" variant="secondary">Renew now</Button>}>
        Renew to keep your custom domain.
      </Alert>
    </main>
  );
}
