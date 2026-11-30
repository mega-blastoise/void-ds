import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger, AlertIcon, Button,
  Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogHeading, DialogIcon, DialogTitle, DialogTrigger, Field, Input, Label,
} from '@void-ds/react';

export function Form() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button>Rename project</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogHeading>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>Names are visible to everyone on your team.</DialogDescription>
          </DialogHeading>
        </DialogHeader>
        <DialogBody>
          <Field><Label>Name</Label><Input defaultValue="Northwind" /></Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose>
          <DialogClose asChild><Button>Save</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function Destructive() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="danger">Delete project</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <DialogHeader>
          <DialogIcon tone="danger"><AlertIcon /></DialogIcon>
          <DialogHeading>
            <AlertDialogTitle>Delete “Northwind”?</AlertDialogTitle>
            <AlertDialogDescription>This permanently removes the project and its 14 versions. This can’t be undone.</AlertDialogDescription>
          </DialogHeading>
        </DialogHeader>
        <DialogFooter variant="bar">
          <AlertDialogCancel asChild><Button variant="secondary">Cancel</Button></AlertDialogCancel>
          <AlertDialogAction asChild><Button variant="danger">Delete project</Button></AlertDialogAction>
        </DialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
