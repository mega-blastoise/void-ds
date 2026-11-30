import { defineMeta } from '../../lib/meta';
export const DropdownMenuMeta = defineMeta({ name: 'DropdownMenu', tier: 'T3', status: 'stable', radix: 'DropdownMenu', element: 'void-menu', css: '@void-ds/css/components/overlay.css',
  description: 'Actions in a menu. Neutral highlight, subtle icons, tracked shortcuts; checkbox/radio items, submenus, danger items.',
  anatomy: { content: '.void-menu', item: '.void-menu__item', indicator: '.void-item-indicator', shortcut: '.void-menu__shortcut', label: '.void-menu__label', separator: '.void-separator', header: '.void-menu__header', subIcon: '.void-menu__sub-icon' },
  props: { variant: { type: "'default' | 'danger'", values: ['default', 'danger'], attribute: 'data-variant (item)', description: 'Danger items for destructive actions.' }, inset: { type: 'boolean', attribute: 'data-inset', description: 'Align with checkbox/radio items.' }, shortcut: { type: 'string', description: 'Trailing shortcut.' } },
  states: ['open', 'item-highlighted', 'item-disabled', 'checkbox-checked', 'submenu', 'danger'],
  a11y: { keyboard: { 'Enter / Space / ↓': 'open', '↑ ↓': 'move', '→ / ←': 'open / close submenu', Esc: 'close', 'Type-ahead': 'jump' }, notes: ['Radix manages roles (menu, menuitem, menuitemcheckbox) and roving focus.'] },
  do: ['Separate destructive items at the end.'], dont: ["Don't use a menu for navigation; use Nav."] });
