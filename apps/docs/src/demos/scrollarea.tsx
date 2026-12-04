import { ScrollArea, Text } from '@void-ds/react';

const files = ['index.md', 'theming.md', 'tokens.md', 'colour.md', 'typography.md', 'button.md', 'card.md', 'dialog.md', 'menu.md', 'select.md', 'tabs.md', 'toast.md'];

export function List() {
  return (
    <ScrollArea type="always" style={{ height: 160, maxWidth: 360 }}>
      <div style={{ padding: 'var(--void-sys-space-3)' }}>
        {files.map((f, i) => <Text key={f} size="sm">{i + 1}. content/{f}</Text>)}
      </div>
    </ScrollArea>
  );
}
