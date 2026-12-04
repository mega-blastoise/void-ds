// void_choose_token: an intent in plain words ("error text on a card") → the
// colour role made for it, checked for contrast against the background the
// intent implies, plus alternatives. Encodes TOKEN_ROLE_MATCH.
import { contrast, resolve } from './color';
import type { Mode } from './data';

type Use = 'text' | 'on-solid' | 'background' | 'border' | 'solid' | 'focus' | 'hover';
const has = (s: string, re: RegExp) => re.test(s);
const TEXTISH = /\b(text|label|copy|title|heading|icon|message|caption|description|hint|placeholder|helper|meta|muted|timestamp|link)\b/;
const TONES: [string, RegExp][] = [
  ['danger', /\b(error|danger|destructive|delete|fail|failed|failure|invalid|critical|remove)\b/],
  ['warning', /\b(warn|warning|caution|pending|expir|risk)/],
  ['success', /\b(success|succeeded|saved|complete|completed|done|valid|healthy|paid)\b/],
  ['info', /\b(info|information|note|tip|notice|neutral status)\b/],
  ['accent', /\b(brand|primary|accent|link|selected|highlight|active)\b/],
];

export interface Choice { role: string; use: Use; tone?: string; background: string; min: number; why: string; alternatives: { role: string; why: string }[] }

export function choose(intent: string): Choice {
  const s = intent.toLowerCase();
  const tone = TONES.find(([, re]) => re.test(s))?.[0];
  const use: Use =
    has(s, /\bfocus\b/) ? 'focus'
    : has(s, /\b(on|label|text|icon) (a |an |the )?(solid|filled|primary button|danger button)\b|\bon (the )?(solid|primary)\b/) ? 'on-solid'
    : has(s, /\b(border|outline|ring|divider|stroke|separator|rule)\b/) ? 'border'
    : has(s, /\bhover\b/) && !has(s, /\btext\b/) ? 'hover'
    : has(s, /\b(solid|filled|button fill|badge fill|dot)\b/) ? 'solid'
    : has(s, /\b(background|bg|fill|surface|banner|panel|wash|callout|highlight|page|canvas|card|menu|dialog|modal)\b/) && !has(s, TEXTISH) ? 'background'
    : 'text';
  const surface =
    has(s, /\b(menu|dialog|modal|popover|toast|overlay|dropdown|tooltip)\b/) ? 'surface-overlay'
    : has(s, /\b(input|field|textarea|form control)\b/) ? 'field'
    : has(s, /\bcard|panel|tile\b/) ? 'surface-raised'
    : 'surface-0';
  const onWash = tone && tone !== 'accent' && has(s, /\b(alert|banner|callout|wash|badge|notice)\b/);
  const t = tone ?? 'accent';

  switch (use) {
    case 'focus': return { role: 'focus', use, background: surface, min: 3, why: 'The focus ring role, tuned for 3:1 against pages and overlays.', alternatives: [{ role: 'accent-ring', why: 'soft ring around fields' }] };
    case 'on-solid': {
      const role = t === 'accent' ? 'accent-fg' : `${t}-on`;
      return { role, use, tone: t, background: t, min: 4.5, why: `Label colour made for the ${t} solid fill.`, alternatives: t === 'accent' ? [{ role: 'secondary-fg', why: 'on the secondary role' }] : [] };
    }
    case 'border':
      return tone
        ? { role: `${tone === 'accent' ? 'accent' : tone}${tone === 'accent' ? '' : '-border'}`, use, tone, background: surface, min: 3, why: `The ${tone} border/ring slot.`, alternatives: [{ role: 'hairline-strong', why: 'neutral control border' }] }
        : { role: 'hairline', use, background: surface, min: 1, why: 'Alpha ring for cards, menus, dialogs and dividers (decorative: no contrast minimum).', alternatives: [{ role: 'hairline-strong', why: 'control borders' }, { role: 'border-strong', why: 'a border that must meet 3:1 (non-text)' }] };
    case 'hover':
      return tone && tone !== 'accent'
        ? { role: `${tone}-muted`, use, tone, background: surface, min: 1, why: `Soft ${tone} hover background.`, alternatives: [{ role: `${tone}-hover`, why: 'hover for a solid fill' }] }
        : { role: 'fill-hover', use, background: surface, min: 1, why: 'Neutral hover fill (ghost buttons, menu items).', alternatives: [{ role: 'accent-muted', why: 'soft accent hover' }, { role: 'fill-active', why: 'pressed state' }] };
    case 'solid':
      return { role: t, use, tone: t, background: surface, min: 3, why: `The ${t} base: solid fills, icons, dots. Put \`${t === 'accent' ? 'accent-fg' : `${t}-on`}\` on it.`, alternatives: [{ role: `${t}-hover`, why: 'its hover' }] };
    case 'background':
      if (tone) return { role: `${tone}-wash`, use, tone, background: surface, min: 1, why: `Subtle ${tone} background; put \`${tone === 'accent' ? 'accent' : `${tone}-fg`}\` text on it.`, alternatives: [{ role: tone, why: 'a solid fill (strong emphasis)' }, { role: `${tone}-muted`, why: 'its hover' }] };
      return { role: surface === 'surface-0' ? (has(s, /\b(sunken|subtle|alt|secondary|sidebar|well)\b/) ? 'surface-1' : 'surface-0') : surface, use, background: 'surface-0', min: 1, why: 'The surface role for that layer (page, card, overlay or field).', alternatives: [{ role: 'surface-raised', why: 'cards' }, { role: 'surface-overlay', why: 'menus, dialogs' }, { role: 'surface-1', why: 'subtle sunken areas' }] };
    default: {
      if (tone === 'accent') return { role: 'accent', use, tone, background: surface, min: 4.5, why: 'Links and accent text.', alternatives: [{ role: 'text', why: 'body text' }] };
      if (tone) return { role: `${tone}-fg`, use, tone, background: onWash ? `${tone}-wash` : surface, min: 4.5, why: `${tone} text, AA on its wash and on surfaces. Pair it with an icon or words; colour alone can't carry status.`, alternatives: [{ role: 'text', why: 'neutral text with a tone icon' }, { role: tone, why: 'icons and dots (3:1 non-text)' }] };
      const role = has(s, /\b(heading|title|headline)\b/) ? 'text-strong' : has(s, /\b(muted|secondary|meta|caption|description|timestamp)\b/) ? 'text-muted' : has(s, /\b(placeholder|hint|helper|subtle|disabled)\b/) ? 'text-subtle' : 'text';
      return { role, use, background: surface, min: 4.5, why: 'The neutral text role for that emphasis.', alternatives: ['text-strong', 'text', 'text-muted', 'text-subtle'].filter((r) => r !== role).map((r) => ({ role: r, why: r === 'text-strong' ? 'headings' : r === 'text' ? 'body' : r === 'text-muted' ? 'secondary text' : 'placeholders, helpers' })) };
    }
  }
}

export function chooseReport(intent: string, brand: string, mode: Mode) {
  const c = choose(intent);
  const fg = resolve(c.role, brand, mode), bg = resolve(c.background, brand, mode);
  const check = fg && bg && c.min > 1 ? contrast(fg, bg, brand, mode) : undefined;
  return { ...c, var: `--void-sys-color-${c.role}`, hex: fg?.hex, check: check ? { against: c.background, ratio: check.ratio, min: c.min, pass: check.ratio >= c.min } : undefined };
}
