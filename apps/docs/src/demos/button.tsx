/* eslint-disable void/one-primary-per-view -- specimen rows: one solid button per size or tone */
import { ArrowRightIcon, Button, ButtonGroup, DownloadIcon, IconButton, MoreIcon, PencilIcon, PlusIcon, TrashIcon } from '@void-ds/react';

export function Variants() {
  return (
    <div className="docs-row">
      <Button>Solid</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="plain">Plain</Button>
      <Button variant="danger">Danger</Button>
    </div>
  );
}

export function Tones() {
  return (
    <div className="docs-row">
      <Button tone="neutral">Neutral</Button>
      <Button variant="soft" tone="neutral">Soft neutral</Button>
      <Button variant="ghost" tone="neutral">Ghost neutral</Button>
      <Button variant="soft" tone="danger">Soft danger</Button>
    </div>
  );
}

export function Sizes() {
  return (
    <div className="docs-row">
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  );
}

export function WithIcons() {
  return (
    <div className="docs-row">
      <Button><PlusIcon />New project</Button>
      <Button variant="secondary">Continue<ArrowRightIcon /></Button>
      <Button variant="soft" shape="pill"><DownloadIcon />Export</Button>
      <IconButton variant="ghost" tone="neutral" aria-label="Edit"><PencilIcon /></IconButton>
      <IconButton variant="ghost" tone="danger" aria-label="Delete"><TrashIcon /></IconButton>
      <IconButton variant="secondary" aria-label="More actions"><MoreIcon /></IconButton>
    </div>
  );
}

export function States() {
  return (
    <div className="docs-row">
      <Button loading>Saving</Button>
      <Button variant="secondary" disabled>Disabled</Button>
      <ButtonGroup aria-label="Range">
        <Button variant="secondary">Day</Button>
        <Button variant="secondary">Week</Button>
        <Button variant="secondary">Month</Button>
      </ButtonGroup>
    </div>
  );
}
