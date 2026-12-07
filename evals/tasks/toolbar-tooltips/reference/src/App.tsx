import { IconButton, LinkIcon, Stack, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@void-ds/react';

const tools = [
  { label: 'Bold', glyph: <b aria-hidden="true">B</b> },
  { label: 'Italic', glyph: <i aria-hidden="true">I</i> },
  { label: 'Insert link', glyph: <LinkIcon /> },
];

export default function App() {
  return (
    <TooltipProvider>
      <Stack direction="row" gap={1} role="toolbar" aria-label="Formatting">
        {tools.map((t) => (
          <Tooltip key={t.label}>
            <TooltipTrigger asChild><IconButton variant="ghost" tone="neutral" aria-label={t.label}>{t.glyph}</IconButton></TooltipTrigger>
            <TooltipContent>{t.label}</TooltipContent>
          </Tooltip>
        ))}
      </Stack>
    </TooltipProvider>
  );
}
