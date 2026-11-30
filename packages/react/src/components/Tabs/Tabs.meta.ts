import { defineMeta } from '../../lib/meta';
export const TabsMeta = defineMeta({ name: 'Tabs', tier: 'T4', status: 'stable', radix: 'Tabs', element: 'void-tabs', css: '@void-ds/css/components/tabs.css',
  description: 'Switch between views. Line (underline, 24px rhythm, counts), pills, or enclosed (segmented).',
  anatomy: { list: '.void-tabs__list', trigger: '.void-tabs__trigger', count: '.void-tabs__count', content: '.void-tabs__content' },
  props: { variant: { type: "'line' | 'pills' | 'enclosed'", values: ['line', 'pills', 'enclosed'], default: 'line', attribute: 'data-variant (list)', description: 'List style.' }, orientation: { type: "'horizontal' | 'vertical'", attribute: 'data-orientation', description: 'Radix orientation.' } },
  states: ['active', 'hover', 'focus', 'disabled', 'with-count'],
  a11y: { keyboard: { '← →': 'move between tabs (automatic activation)', 'Home / End': 'first / last' }, notes: ['Radix sets tablist/tab/tabpanel roles and aria-controls.'] },
  do: ['Keep tab labels to one or two words.'], dont: ["Don't use tabs for sequential steps."] });
export const SegmentedMeta = defineMeta({ name: 'Segmented', tier: 'T4', status: 'stable', radix: 'ToggleGroup', element: 'void-segmented', css: '@void-ds/css/components/tabs.css',
  description: 'Single-choice segmented control (ToggleGroup); the ThemeSwitcher look.',
  anatomy: { root: '.void-segmented', item: '.void-segmented__item' }, props: { value: { type: 'string', attribute: 'data-state="on" (item)', description: 'Selected item.' } },
  states: ['on', 'off', 'hover', 'focus'], a11y: { keyboard: { '← →': 'move', 'Space / Enter': 'select' }, notes: ['Label the group with aria-label.'] }, do: [], dont: ["Don't use for navigation between pages; use Tabs or Nav."] });
