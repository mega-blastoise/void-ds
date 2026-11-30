import { Badge, CheckIcon } from '@void-ds/react';

const tones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'] as const;

export function Variants() {
  return (
    <div className="docs-row">
      <Badge variant="surface">Surface</Badge>
      <Badge variant="soft" tone="accent">Soft</Badge>
      <Badge variant="solid" tone="accent">Solid</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="dot" tone="success">Dot</Badge>
    </div>
  );
}

export function Tones() {
  return (
    <div className="docs-row">
      {tones.map((t) => <Badge key={t} tone={t} variant="soft">{t}</Badge>)}
    </div>
  );
}

export function SizesAndShapes() {
  return (
    <div className="docs-row">
      <Badge size="sm" tone="accent">Small</Badge>
      <Badge tone="accent">Medium</Badge>
      <Badge size="lg" tone="accent">Large</Badge>
      <Badge shape="pill" tone="success"><CheckIcon />Verified</Badge>
    </div>
  );
}
