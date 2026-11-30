import { Link, Text } from '@void-ds/react';

export function Links() {
  return (
    <div className="docs-row" style={{ gap: '1.5rem' }}>
      <Link href="#links">Read the RFC</Link>
      <Link variant="quiet" href="#links">View changelog</Link>
      <Text size="sm">Inline: see the <Link href="#links">migration guide</Link> first.</Text>
    </div>
  );
}
