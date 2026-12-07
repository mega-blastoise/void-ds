import { Button, Card, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, Choice, ChoiceLabel, Container, ProgressField, Stack } from '@void-ds/react';

const steps = [
  { label: 'Create a project', done: true },
  { label: 'Invite your team', done: true },
  { label: 'Connect a domain', done: false },
  { label: 'Publish', done: false },
];

export default function App() {
  const done = steps.filter((s) => s.done).length;
  return (
    <Container size="sm">
      <Card>
        <CardHeader><div><CardTitle>Get started</CardTitle><CardDescription>Four steps to your first published site.</CardDescription></div></CardHeader>
        <Stack gap={4}>
          <ProgressField label="Setup progress" value={done} max={steps.length} valueText={`${done} of ${steps.length}`} />
          <Stack gap={2}>
            {steps.map((s) => <Choice key={s.label}><Checkbox defaultChecked={s.done} /><ChoiceLabel>{s.label}</ChoiceLabel></Choice>)}
          </Stack>
        </Stack>
        <CardFooter><Button variant="ghost" tone="neutral">Dismiss</Button></CardFooter>
      </Card>
    </Container>
  );
}
