// check:refs (SPEC §5.2, §9.4): tier rules and the closed category vocabulary.

import type { TransformedToken } from 'style-dictionary/types';
import { NS } from './expand.ts';

/** SPEC §5.2 rule 3, amended 2026-11-30 with the personality categories (§5.5.1). */
export const CATEGORIES = new Set([
  'color', 'space', 'size', 'radius', 'border', 'font', 'text', 'leading', 'tracking', 'weight', 'shadow',
  'motion', 'z', 'opacity', 'breakpoint',
  // personality / behaviour categories
  'hover', 'heading', 'prose', 'focus', 'backdrop',
]);

const REF = /\{([^}]+)\}/g;

export function checkRefs(tokens: TransformedToken[]): string[] {
  const errors: string[] = [];
  const known = new Set(tokens.map((t) => t.path.join('.')));
  for (const t of tokens) {
    const id = t.path.join('.');
    const [tierName, category] = t.path;
    if (tierName !== 'ref' && tierName !== 'sys') errors.push(`${id}: unknown tier "${tierName}" (ref | sys)`);
    if (!category || !CATEGORIES.has(category)) errors.push(`${id}: category "${category}" is not in the closed vocabulary`);
    const values = [t.original.$value, t.original.$extensions?.[NS]?.dark].filter((v) => typeof v === 'string') as string[];
    for (const v of values) {
      for (const [, ref] of v.matchAll(REF)) {
        if (!known.has(ref!)) errors.push(`${id}: dangling reference {${ref}}`);
        if (tierName === 'ref' && !ref!.startsWith('ref.')) errors.push(`${id}: ref tokens may only reference ref tokens (got {${ref}})`);
      }
      if (/var\(--void-/.test(v)) errors.push(`${id}: use a DTCG alias {…}, not var(--void-…)`);
    }
  }
  return errors;
}
