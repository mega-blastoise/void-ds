import { Card, Container, Grid, Separator, SeparatorLabel, Stack, Text } from '@void-ds/react';

const Box = ({ children }: { children: string }) => <Card variant="subtle" size="sm"><Text size="sm">{children}</Text></Card>;

export function StackAndGrid() {
  return (
    <Stack gap={6}>
      <Stack direction="row" gap={3}><Box>Stack</Box><Box>row</Box><Box>gap 3</Box></Stack>
      <Grid cols={3} gap={3}><Box>Grid</Box><Box>three</Box><Box>columns</Box><Box>wraps</Box><Box>to</Box><Box>rows</Box></Grid>
      <Grid cols="auto"><Box>auto</Box><Box>fills</Box><Box>the</Box><Box>row</Box></Grid>
    </Stack>
  );
}

export function Separators() {
  return (
    <Container size="sm">
      <Stack gap={4}>
        <Text size="sm">Above a default separator</Text>
        <Separator />
        <Text size="sm">Above a strong separator</Text>
        <Separator variant="strong" />
        <SeparatorLabel>or continue with</SeparatorLabel>
      </Stack>
    </Container>
  );
}
