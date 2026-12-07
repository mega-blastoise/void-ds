import { Heading, Stack } from '@void-ds/react';

export default function App() {
  return (
    <header>
      <Stack direction="row" gap={4}>
        <Heading level={1} size={5}>Acme</Heading>
      </Stack>
    </header>
  );
}
