import {
  Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, Choice, ChoiceDescription, ChoiceLabel, ChoiceText,
  Container, Field, Heading, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, Separator, Stack, Switch,
} from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <Stack gap={6}>
        <Heading level={1} size={3}>Settings</Heading>
        <Card>
          <CardHeader><div><CardTitle>Preferences</CardTitle><CardDescription>Applied immediately.</CardDescription></div></CardHeader>
          <CardBody>
            <Choice>
              <ChoiceText><ChoiceLabel>Reduce motion</ChoiceLabel><ChoiceDescription>Shortens transitions across the app.</ChoiceDescription></ChoiceText>
              <Switch />
            </Choice>
            <Separator />
            <Choice>
              <ChoiceText><ChoiceLabel>Weekly digest</ChoiceLabel><ChoiceDescription>A Monday summary of activity.</ChoiceDescription></ChoiceText>
              <Switch defaultChecked />
            </Choice>
          </CardBody>
        </Card>
        <Card asChild>
          <form onSubmit={(e) => e.preventDefault()}>
            <CardHeader><div><CardTitle>Workspace</CardTitle><CardDescription>Saved when you press Save changes.</CardDescription></div></CardHeader>
            <CardBody>
              <Field><Label>Workspace name</Label><Input name="name" defaultValue="Northwind" /></Field>
              <Field>
                <Label>Default visibility</Label>
                <Select name="visibility" defaultValue="team">
                  <SelectTrigger />
                  <SelectContent>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="team">Team</SelectItem>
                    <SelectItem value="public">Public</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </CardBody>
            <CardFooter><Button type="reset" variant="secondary">Cancel</Button><Button type="submit">Save changes</Button></CardFooter>
          </form>
        </Card>
      </Stack>
    </Container>
  );
}
