import { Heading, Stack, ThemeSwitcher, VoidThemeProvider } from '@void-ds/react';

export default function App() {
  return (
    <VoidThemeProvider>
      <header>
        <Stack direction="row" gap={4}>
          <Heading level={1} size={5}>Acme</Heading>
          <ThemeSwitcher control="brand" />
          <ThemeSwitcher control="mode" />
        </Stack>
      </header>
    </VoidThemeProvider>
  );
}
