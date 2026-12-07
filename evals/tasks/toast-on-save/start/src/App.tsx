import { Button, Card, CardBody, CardFooter, Container, Field, Input, Label } from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <Card asChild>
        <form onSubmit={(e) => e.preventDefault()}>
          <CardBody>
            <Field><Label>Display name</Label><Input name="name" defaultValue="Ada Lovelace" /></Field>
          </CardBody>
          <CardFooter><Button type="submit">Save profile</Button></CardFooter>
        </form>
      </Card>
    </Container>
  );
}
