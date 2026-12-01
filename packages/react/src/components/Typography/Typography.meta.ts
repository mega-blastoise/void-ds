import { defineMeta } from '../../lib/meta';
const base = { tier: 'T1', status: 'stable', css: '@void-ds/css/components/typography.css', states: ['default'] } as const;
export const HeadingMeta = defineMeta({ ...base, name: 'Heading', element: 'void-heading', description: 'Section heading in the brand display face; level and visual size are independent.', anatomy: { root: '.void-heading' },
  props: { level: { type: '1–6', default: '2', description: 'Renders h1…h6.' }, size: { type: '1–6', attribute: 'data-size', description: 'Visual size (defaults to level).' } },
  a11y: { notes: ['Keep levels sequential; change size, not level, for visual hierarchy.'] }, do: ['One level-1 heading per page.'], dont: ["Don't skip levels for styling."],
  intent: {
    purpose: 'Title a page or section at the right outline level.',
    useWhen: ['Page titles and section titles in app UI'],
    avoidWhen: [{ when: 'Headings inside rendered Markdown', use: 'Prose' }],
    alternatives: ['Text', 'Prose'],
  },
  content: {
    label: 'Sentence case; describe the section, not \'Section 1\'.',
  },
  examples: ['typography/Headings'],
  antiPatterns: [{ id: 'skipped-level', description: 'Choosing level for size (use size, keep levels in order).' }],
});
export const TextMeta = defineMeta({ ...base, name: 'Text', element: 'void-text', description: 'Body text in the brand body face with size and tone.', anatomy: { root: '.void-text' },
  props: { size: { type: "'xs' | 'sm' | 'md' | 'lg'", values: ['xs', 'sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: 'Type step.' }, tone: { type: 'string', values: ['default', 'strong', 'muted', 'subtle'], default: 'default', attribute: 'data-tone', description: 'Text colour role.' } },
  a11y: { notes: ['subtle is for helper text and placeholders only (AA at 4.5:1 on canvas).'] }, do: ['Use muted for metadata.'], dont: ["Don't use subtle for body copy."],
  intent: {
    purpose: 'Set body text in the system sizes and tones.',
    useWhen: ['Descriptions, helper text, metadata'],
    alternatives: ['Heading', 'Prose'],
  },
  examples: ['typography/TextTones'],
});
export const CodeMeta = defineMeta({ ...base, name: 'Code', element: 'void-code', description: 'Inline code, plus Pre for blocks and Kbd for keys.', anatomy: { code: '.void-code', pre: '.void-pre', kbd: '.void-kbd' }, props: {},
  a11y: { notes: ['Kbd renders <kbd>; group chords as separate Kbd elements.'] }, do: [], dont: [],
  intent: {
    purpose: 'Mark up inline code, tokens and identifiers.',
    useWhen: ['Inline identifiers, commands, token names'],
    avoidWhen: [{ when: 'Multi-line code', use: 'Prose' }],
  },
  examples: ['typography/Inline'],
});
