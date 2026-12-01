import { Code } from '@void-ds/react';
import type { ReactNode } from 'react';

/** Knowledge strings use `backticks` for code; render those as <Code>, the rest as text. */
export function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`)/g).filter(Boolean).map((part, i) =>
    part.startsWith('`') && part.endsWith('`') ? <Code key={i}>{part.slice(1, -1)}</Code> : part);
}
