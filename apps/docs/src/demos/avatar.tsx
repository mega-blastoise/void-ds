import { Avatar, AvatarGroup } from '@void-ds/react';

export function Sizes() {
  return (
    <div className="docs-row">
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Avatar key={s} size={s} fallback="AL" />)}
    </div>
  );
}

export function TonesAndStatus() {
  return (
    <div className="docs-row">
      <Avatar tone="accent" fallback="AL" />
      <Avatar tone="info" fallback="BK" status />
      <Avatar tone="success" fallback="CJ" shape="square" />
      <Avatar size="lg" tone="warning" fallback="DM" status="warning" statusLabel="Away" />
    </div>
  );
}

export function Group() {
  return (
    <AvatarGroup>
      <Avatar fallback="AL" tone="info" />
      <Avatar fallback="BK" tone="success" />
      <Avatar fallback="CJ" tone="warning" />
      <Avatar fallback="+12" overflow />
    </AvatarGroup>
  );
}
