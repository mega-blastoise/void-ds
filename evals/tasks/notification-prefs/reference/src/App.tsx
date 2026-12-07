import { Button, Card, CardFooter, CardHeader, CardTitle, Checkbox, Choice, ChoiceLabel, Container, Fieldset, FieldsetLegend, Radio, RadioGroup, Stack } from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <Card asChild>
        <form onSubmit={(e) => e.preventDefault()}>
          <CardHeader><CardTitle>Email notifications</CardTitle></CardHeader>
          <Stack gap={6}>
            <Fieldset>
              <FieldsetLegend>Frequency</FieldsetLegend>
              <RadioGroup aria-label="Frequency" name="frequency" defaultValue="daily">
                <Choice><Radio value="immediately" /><ChoiceLabel>Immediately</ChoiceLabel></Choice>
                <Choice><Radio value="daily" /><ChoiceLabel>Daily digest</ChoiceLabel></Choice>
                <Choice><Radio value="weekly" /><ChoiceLabel>Weekly digest</ChoiceLabel></Choice>
                <Choice><Radio value="never" /><ChoiceLabel>Never</ChoiceLabel></Choice>
              </RadioGroup>
            </Fieldset>
            <Fieldset>
              <FieldsetLegend>Topics</FieldsetLegend>
              <Stack gap={2}>
                <Choice><Checkbox name="mentions" defaultChecked /><ChoiceLabel>Mentions</ChoiceLabel></Choice>
                <Choice><Checkbox name="comments" defaultChecked /><ChoiceLabel>Comments</ChoiceLabel></Choice>
                <Choice><Checkbox name="updates" /><ChoiceLabel>Product updates</ChoiceLabel></Choice>
              </Stack>
            </Fieldset>
          </Stack>
          <CardFooter><Button type="submit">Save preferences</Button></CardFooter>
        </form>
      </Card>
    </Container>
  );
}
