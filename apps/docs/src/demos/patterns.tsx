// Pattern recipes (SPEC-AGENTIC §3.3). Each export is the live demo AND the
// recipe source served by the pattern page and, from A4, `void_pattern`.
import {
  AppShell as VoidAppShell, AppShellHeader, AppShellMain, AppShellSidebar, EmptyState as VoidEmptyState, EmptyStateActions, EmptyStateDescription,
  EmptyStateIcon, EmptyStateTitle, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, UnstyledButton, VisuallyHidden,
  Alert, AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle,
  AlertDialogTrigger, AlertIcon, Avatar, Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Button, ButtonGroup,
  Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, Choice, ChoiceDescription, ChoiceLabel, ChoiceText,
  ChevronLeftIcon, ChevronRightIcon, Container, DialogFooter, DialogHeader, DialogHeading, DialogIcon, DropdownMenu,
  DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, Eyebrow, Field, FieldError, FieldHint,
  FolderIcon, Grid, Heading, HomeIcon, Input, InputGroup, InputSlot, Label, LogOutIcon, Nav, NavHeading, NavLink, NavLinkCount,
  Pagination, PaginationSummary, PlusIcon, Popover, PopoverContent, PopoverFooter, PopoverHeader, PopoverTitle, PopoverTrigger,
  Progress, ProgressField, Prose, SearchIcon, Segmented, SegmentedItem, Select, SelectContent, SelectItem, SelectTrigger, Separator,
  SettingsIcon, SlidersIcon, Spinner, Stack, Switch, Text, ToastAction, ToastProvider, UsersIcon, useToast,
} from '@void-ds/react';
import { useState, type SyntheticEvent } from 'react';

/** Validate on submit, show errors next to each field, summarise above the form. */
export function FormValidation() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    if (!String(data.get('name')).trim()) next.name = 'Enter a project name.';
    if (!/^[a-z0-9-]+$/.test(String(data.get('slug')))) next.slug = 'Use lowercase letters, numbers and dashes.';
    setErrors(next);
  };
  const count = Object.keys(errors).length;
  return (
    <form onSubmit={submit} noValidate style={{ maxWidth: 420 }}>
      <Stack gap={4}>
        {count > 0 && <Alert tone="danger" title={`Fix ${count} ${count === 1 ? 'problem' : 'problems'} to continue`} />}
        <Field invalid={!!errors.name} required>
          <Label>Project name</Label>
          <Input name="name" />
          {errors.name ? <FieldError>{errors.name}</FieldError> : <FieldHint>Visible to your team.</FieldHint>}
        </Field>
        <Field invalid={!!errors.slug} required>
          <Label>URL slug</Label>
          <Input name="slug" defaultValue="North Wind" />
          {errors.slug && <FieldError>{errors.slug}</FieldError>}
        </Field>
        <Stack direction="row" gap={3}>
          <Button type="submit">Create project</Button>
          <Button type="reset" variant="secondary" onClick={() => setErrors({})}>Reset</Button>
        </Stack>
      </Stack>
    </form>
  );
}

/** Sections as cards; instant settings use Switch, submitted ones use a form with one primary. */
export function SettingsPage() {
  return (
    <Stack gap={6} style={{ maxWidth: 560 }}>
      <Card>
        <CardHeader><div><CardTitle>Preferences</CardTitle><CardDescription>Applied immediately.</CardDescription></div></CardHeader>
        <CardBody>
          <Choice style={{ display: 'flex', justifyContent: 'space-between' }}>
            <ChoiceText><ChoiceLabel>Reduce motion</ChoiceLabel><ChoiceDescription>Shortens transitions across the app.</ChoiceDescription></ChoiceText>
            <Switch />
          </Choice>
          <Separator />
          <Choice style={{ display: 'flex', justifyContent: 'space-between' }}>
            <ChoiceText><ChoiceLabel>Weekly digest</ChoiceLabel><ChoiceDescription>A Monday summary of activity.</ChoiceDescription></ChoiceText>
            <Switch defaultChecked />
          </Choice>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><div><CardTitle>Workspace</CardTitle><CardDescription>Saved when you press Save changes.</CardDescription></div></CardHeader>
        <CardBody>
          <Field><Label>Workspace name</Label><Input defaultValue="Northwind" /></Field>
          <Field>
            <Label>Default visibility</Label>
            <Select defaultValue="team">
              <SelectTrigger />
              <SelectContent><SelectItem value="private">Private</SelectItem><SelectItem value="team">Team</SelectItem><SelectItem value="public">Public</SelectItem></SelectContent>
            </Select>
          </Field>
        </CardBody>
        <CardFooter><Button variant="secondary">Cancel</Button><Button>Save changes</Button></CardFooter>
      </Card>
    </Stack>
  );
}

/** Irreversible action → AlertDialog that names the object and the action. */
export function DestructiveConfirmation() {
  return (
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
  );
}

/** Nothing here yet: say why, and offer the one next step. */
export function EmptyState() {
  return (
    <VoidEmptyState variant="dashed">
      <EmptyStateIcon><FolderIcon /></EmptyStateIcon>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>Projects group your pages, members and settings. Create one to get started.</EmptyStateDescription>
      <EmptyStateActions><Button><PlusIcon />New project</Button></EmptyStateActions>
    </VoidEmptyState>
  );
}

/** Match the indicator to the wait: button, region, or task with a known end. */
export function LoadingStates() {
  const [saving, setSaving] = useState(false);
  return (
    <Stack gap={6} style={{ maxWidth: 480 }}>
      <Stack direction="row" gap={3}>
        <Button loading={saving} onClick={() => { setSaving(true); setTimeout(() => setSaving(false), 1500); }}>Save changes</Button>
      </Stack>
      <Card size="sm" aria-busy="true">
        <VisuallyHidden>Loading members</VisuallyHidden>
        <Stack gap={3}>
          {[0, 1].map((i) => (
            <Stack key={i} direction="row" gap={3} style={{ alignItems: 'center' }}>
              <Skeleton shape="circle" width="2rem" />
              <Stack gap={1} style={{ flex: 1 }}><Skeleton width="45%" /><Skeleton width="30%" /></Stack>
            </Stack>
          ))}
        </Stack>
      </Card>
      <Text size="sm" tone="muted" asChild><span style={{ display: 'inline-flex', gap: 'var(--void-sys-space-2)', alignItems: 'center' }}><Spinner size="sm" aria-hidden="true" />Loading activity…</span></Text>
      <ProgressField label="Importing pages" value={64} hint="27 of 42 · about 10 seconds left" />
    </Stack>
  );
}

/** A full-page error: what happened, what to do, and a way out. */
export function ErrorPage() {
  return (
    <Container size="sm">
      <Stack gap={4}>
        <Eyebrow>Error 404</Eyebrow>
        <Heading level={1} size={2}>We can’t find that page</Heading>
        <Text tone="muted">It may have been moved or deleted. Check the address, or go back to your projects.</Text>
        <Stack direction="row" gap={3}>
          <Button asChild><a href="#recipe">Go to projects</a></Button>
          <Button asChild variant="secondary"><a href="#recipe">Contact support</a></Button>
        </Stack>
      </Stack>
    </Container>
  );
}

const rows = [
  { name: 'Northwind', owner: 'Ada L.', status: 'Live', tone: 'success' },
  { name: 'Contoso', owner: 'Grace H.', status: 'Draft', tone: 'neutral' },
  { name: 'Fabrikam', owner: 'Alan T.', status: 'Review', tone: 'warning' },
] as const;

/** Search, filter and view controls above the data; pagination below. */
export function TableToolbar() {
  return (
    <Card>
      <Stack gap={4}>
        <Stack direction="row" gap={3} style={{ flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <InputGroup style={{ maxWidth: 280 }}>
            <InputSlot><SearchIcon /></InputSlot>
            <Input aria-label="Search projects" placeholder="Search projects" />
          </InputGroup>
          <Stack direction="row" gap={2}>
            <Popover>
              <PopoverTrigger asChild><Button variant="secondary"><SlidersIcon />Filter</Button></PopoverTrigger>
              <PopoverContent align="end" aria-label="Filter projects">
                <PopoverHeader><PopoverTitle>Status</PopoverTitle></PopoverHeader>
                <Stack gap={2}>
                  <Choice><Checkbox defaultChecked /><ChoiceLabel>Live</ChoiceLabel></Choice>
                  <Choice><Checkbox defaultChecked /><ChoiceLabel>Draft</ChoiceLabel></Choice>
                </Stack>
                <PopoverFooter><Button size="sm">Apply</Button></PopoverFooter>
              </PopoverContent>
            </Popover>
            <Segmented aria-label="Density" defaultValue="comfortable">
              <SegmentedItem value="compact">Compact</SegmentedItem>
              <SegmentedItem value="comfortable">Comfortable</SegmentedItem>
            </Segmented>
          </Stack>
        </Stack>
        <Table aria-label="Projects">
          <TableHeader><TableRow><TableHead>Project</TableHead><TableHead>Owner</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>{rows.map((r) => (
            <TableRow key={r.name}><TableCell emphasis>{r.name}</TableCell><TableCell>{r.owner}</TableCell><TableCell><Badge tone={r.tone} variant="soft">{r.status}</Badge></TableCell></TableRow>
          ))}</TableBody>
        </Table>
        <Pagination justify="between" aria-label="Projects">
          <PaginationSummary>Showing <b>1</b> to <b>3</b> of <b>24</b></PaginationSummary>
          <ButtonGroup>
            <Button variant="secondary" aria-label="Previous page" disabled><ChevronLeftIcon /></Button>
            <Button variant="secondary" aria-label="Next page"><ChevronRightIcon /></Button>
          </ButtonGroup>
        </Pagination>
      </Stack>
    </Card>
  );
}

/** One primary action, labelled fields, an error that says how to recover. */
export function SignIn() {
  const [failed, setFailed] = useState(false);
  return (
    <Card style={{ maxWidth: 380 }}>
      <form onSubmit={(e) => { e.preventDefault(); setFailed(true); }}>
        <Stack gap={4}>
          <Stack gap={1}>
            <Heading level={2} size={3}>Sign in</Heading>
            <Text size="sm" tone="muted">Use your work email.</Text>
          </Stack>
          {failed && <Alert tone="danger" title="Email or password is incorrect">Check both and try again, or reset your password.</Alert>}
          <Field><Label>Email</Label><Input type="email" autoComplete="email" defaultValue="ada@northwind.example" /></Field>
          <Field><Label>Password</Label><Input type="password" autoComplete="current-password" /></Field>
          <Button type="submit">Sign in</Button>
          <Separator />
          <Button variant="ghost" tone="neutral" type="button">Forgot password?</Button>
        </Stack>
      </form>
    </Card>
  );
}

/** Where you are, what this is, and the page's one primary action. */
export function DashboardHeader() {
  return (
    <Stack gap={4}>
      <Breadcrumb size="sm">
        <BreadcrumbItem><BreadcrumbLink href="#recipe" aria-label="Home"><HomeIcon /></BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbLink href="#recipe">Projects</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbItem><BreadcrumbPage>Northwind</BreadcrumbPage></BreadcrumbItem>
      </Breadcrumb>
      <Stack direction="row" gap={4} style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Stack gap={1}>
          <Stack direction="row" gap={2} style={{ alignItems: 'center' }}><Heading level={1} size={3}>Northwind</Heading><Badge tone="success" variant="soft">Live</Badge></Stack>
          <Text size="sm" tone="muted">42 pages · 12 members · published today</Text>
        </Stack>
        <Stack direction="row" gap={2}>
          <Button variant="secondary">Share</Button>
          <Button>Publish</Button>
        </Stack>
      </Stack>
      <Grid cols={3} gap={3}>
        {[['Visitors', '12.4k', 'success'], ['Avg. read', '3m 20s', 'info'], ['Bounce', '41%', 'warning']].map(([label, value, tone]) => (
          <Card key={label} size="sm"><Text size="sm" tone="muted">{label}</Text><Heading level={3} size={3}>{value}</Heading><Progress aria-label={`${label} trend`} value={60} tone={tone as 'success'} size="sm" /></Card>
        ))}
      </Grid>
    </Stack>
  );
}

/** AppShell frame: sidebar Nav, account menu on an avatar trigger, header with the page action, main. */
export function AppShell() {
  return (
    <VoidAppShell height="auto" style={{ minHeight: 300 }}>
      <AppShellSidebar>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <UnstyledButton block><Avatar size="xs" tone="accent" fallback="AL" /><Text size="sm">Ada Lovelace</Text></UnstyledButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem><SettingsIcon />Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem><LogOutIcon />Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Nav orientation="vertical" aria-label="Workspace">
          <NavHeading>Workspace</NavHeading>
          <NavLink href="#recipe" active><FolderIcon />Projects<NavLinkCount>24</NavLinkCount></NavLink>
          <NavLink href="#recipe"><UsersIcon />Members</NavLink>
          <NavLink href="#recipe"><SettingsIcon />Settings</NavLink>
        </Nav>
      </AppShellSidebar>
      <AppShellHeader>
        <Heading level={2} size={5}>Projects</Heading>
        <Button size="sm" style={{ marginInlineStart: 'auto' }}><PlusIcon />New project</Button>
      </AppShellHeader>
      <AppShellMain><Text size="sm" tone="muted">Page content goes here.</Text></AppShellMain>
    </VoidAppShell>
  );
}

function FeedbackButtons() {
  const toast = useToast();
  return (
    <Stack gap={4}>
      <Stack direction="row" gap={3}>
        <Button onClick={() => toast({ tone: 'success', title: 'Page archived', actions: <ToastAction altText="Undo archive">Undo</ToastAction> })}>Archive page</Button>
        <Button variant="secondary" onClick={() => toast({ variant: 'inverted', title: 'Link copied', icon: null })}>Copy link</Button>
      </Stack>
      <Alert tone="warning" title="3 pages have broken links">Fix them before publishing; they’re listed in Checks.</Alert>
    </Stack>
  );
}

/** Transient confirmation → Toast (with Undo). Persistent problem → Alert on the page. */
export function FeedbackChoice() {
  return <ToastProvider><FeedbackButtons /></ToastProvider>;
}

/** Editorial reading: Prose at the brand's measure, metadata above, related below. */
export function LongFormArticle() {
  return (
    <Container size="sm">
      <Stack gap={4}>
        <Eyebrow>Essay · 8 min read</Eyebrow>
        <Heading level={1} size={2}>The cascade is the API</Heading>
        <Stack direction="row" gap={2} style={{ alignItems: 'center' }}><Avatar size="sm" fallback="AL" /><Text size="sm" tone="muted">Ada Lovelace · 30 Nov 2026</Text></Stack>
        <Prose>
          <p data-lead="">Every component is a class, a few data attributes and some public custom properties.</p>
          <p>Your rules are unlayered, so they beat the library’s layered ones without <code>!important</code>. That single fact removes most of the specificity fights a design system usually starts.</p>
          <blockquote><p>Tokens are the contract; components are a consequence.</p></blockquote>
        </Prose>
      </Stack>
    </Container>
  );
}
