import { defineMeta } from '../../lib/meta';
export const PopoverMeta = defineMeta({ name: 'Popover', tier: 'T3', status: 'stable', radix: 'Popover', element: 'void-popover', css: '@void-ds/css/components/popover.css + overlay.css',
  description: 'Non-modal floating panel anchored to a trigger (filters, quick settings).',
  anatomy: { content: '.void-popover', header: '.void-popover__header', title: '.void-popover__title', description: '.void-popover__description', footer: '.void-popover__footer', arrow: '.void-popover__arrow' },
  props: { arrow: { type: 'boolean', default: 'false', description: 'Arrow pointing at the trigger.' }, side: { type: "'top' | 'right' | 'bottom' | 'left'", attribute: 'data-side', description: 'Preferred side (Radix).' } },
  states: ['open'], a11y: { keyboard: { Esc: 'close', Tab: 'moves into content' }, notes: ['Not a dialog: no focus trap. Use Dialog for blocking tasks.'] },
  do: ['Keep popovers small; put Apply/Reset in PopoverFooter.'], dont: ["Don't nest popovers."],
  intent: {
    purpose: 'Show interactive content anchored to a trigger without blocking the page.',
    useWhen: ['Filters', 'Quick edit forms', 'Pickers'],
    avoidWhen: [{ when: 'A short non-interactive label', use: 'Tooltip' }, { when: 'A focused task that needs full attention', use: 'Dialog' }, { when: 'A list of actions', use: 'DropdownMenu' }],
    alternatives: ['Tooltip', 'Dialog', 'DropdownMenu'],
  },
  examples: ['popover/Filters'],
});
export const TooltipMeta = defineMeta({ name: 'Tooltip', tier: 'T3', status: 'stable', radix: 'Tooltip', element: 'void-tooltip', css: '@void-ds/css/components/tooltip.css',
  description: 'Inverted hint for an icon button or truncated text; optional keyboard shortcut.',
  anatomy: { content: '.void-tooltip', arrow: '.void-tooltip__arrow' },
  props: { arrow: { type: 'boolean', default: 'true', description: 'Arrow pointing at the trigger.' }, side: { type: "'top' | 'right' | 'bottom' | 'left'", attribute: 'data-side', description: 'Preferred side.' } },
  states: ['open', 'with-shortcut'], a11y: { keyboard: { Focus: 'opens', Esc: 'closes' }, notes: ['Needs a TooltipProvider ancestor.', 'Supplementary only: the trigger still needs its own accessible name.'] },
  do: ['Use for icon-only buttons.'], dont: ["Don't put interactive content in a tooltip; use Popover."],
  intent: {
    purpose: 'Name or briefly explain a control on hover and focus.',
    useWhen: ['Icon-only buttons', 'Keyboard shortcut hints'],
    avoidWhen: [{ when: 'Interactive or essential content', use: 'Popover' }],
    alternatives: ['Popover'],
  },
  composition: {
    requires: ['TooltipProvider'],
    commonWith: ['IconButton', 'Kbd'],
  },
  examples: ['popover/Tooltips'],
  antiPatterns: [{ id: 'essential-in-tooltip', description: 'Putting information users need only in a tooltip.' }],
});
