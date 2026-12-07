import { Button, Card, CardBody, CardFooter, Container, Field, Input, Label, ToastProvider, useToast } from '@void-ds/react';

function ProfileForm() {
  const toast = useToast();
  return (
    <Card asChild>
      <form onSubmit={(e) => { e.preventDefault(); toast({ tone: 'success', title: 'Profile saved' }); }}>
        <CardBody>
          <Field><Label>Display name</Label><Input name="name" defaultValue="Ada Lovelace" /></Field>
        </CardBody>
        <CardFooter><Button type="submit">Save profile</Button></CardFooter>
      </form>
    </Card>
  );
}

export default function App() {
  return <ToastProvider><Container size="sm"><ProfileForm /></Container></ToastProvider>;
}
