import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger,
  AlertIcon, Button, Card, CardBody, CardDescription, CardHeader, CardTitle, Container, DialogFooter, DialogHeader, DialogHeading, DialogIcon,
} from '@void-ds/react';

export default function App() {
  return (
    <Container size="sm">
      <Card>
        <CardHeader><div><CardTitle>Danger zone</CardTitle><CardDescription>Deleting a workspace removes it for everyone.</CardDescription></div></CardHeader>
        <CardBody>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="soft" tone="danger">Delete workspace</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <DialogHeader>
                <DialogIcon tone="danger"><AlertIcon /></DialogIcon>
                <DialogHeading>
                  <AlertDialogTitle>Delete “Northwind”?</AlertDialogTitle>
                  <AlertDialogDescription>All 42 pages and their history are removed for everyone. This can’t be undone.</AlertDialogDescription>
                </DialogHeading>
              </DialogHeader>
              <DialogFooter variant="bar">
                <AlertDialogCancel asChild><Button variant="secondary">Keep workspace</Button></AlertDialogCancel>
                <AlertDialogAction asChild><Button variant="danger">Delete workspace</Button></AlertDialogAction>
              </DialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardBody>
      </Card>
    </Container>
  );
}
