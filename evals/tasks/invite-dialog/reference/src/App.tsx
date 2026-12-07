import {
  Button, Container, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  Field, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, Stack,
} from '@void-ds/react';

export default function App() {
  return (
    <Container size="md">
      <Dialog>
        <DialogTrigger asChild><Button>Invite teammate</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite a teammate</DialogTitle>
            <DialogDescription>They’ll get an email with a link to join Northwind.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <Stack gap={4}>
              <Field><Label>Email</Label><Input type="email" name="email" autoComplete="off" /></Field>
              <Field>
                <Label>Role</Label>
                <Select name="role" defaultValue="member">
                  <SelectTrigger />
                  <SelectContent><SelectItem value="member">Member</SelectItem><SelectItem value="admin">Admin</SelectItem></SelectContent>
                </Select>
              </Field>
            </Stack>
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose>
            <Button>Send invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Container>
  );
}
