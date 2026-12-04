import { defineMeta } from '../../lib/meta';
export const TableMeta = defineMeta({
  name: 'Table', tier: 'T2', status: 'stable', css: '@void-ds/css/components/table.css',
  description: 'Tabular data in a native <table>: header, body, footer, caption, sortable headers, selected rows, density and striping. Scrolls horizontally when wider than its box.',
  anatomy: {
    wrapper: '.void-table-wrap', root: '.void-table', header: '.void-table__header', body: '.void-table__body', footer: '.void-table__footer',
    caption: '.void-table__caption', row: '.void-table__row', head: '.void-table__head', cell: '.void-table__cell', sort: '.void-table__sort', empty: '.void-table__empty',
  },
  props: {
    size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: 'Row density.' },
    variant: { type: "'plain' | 'surface'", values: ['plain', 'surface'], default: 'plain', attribute: 'data-variant (on the wrapper)', description: 'surface puts the table on a raised card.' },
    striped: { type: 'boolean', attribute: 'data-striped', description: 'Zebra rows.' },
    interactive: { type: 'boolean', attribute: 'data-interactive', description: 'Rows fill on hover; for clickable rows.' },
    selected: { type: 'boolean', attribute: 'data-state="selected"', description: 'TableRow: selected row.' },
    align: { type: "'start' | 'center' | 'end'", values: ['start', 'center', 'end'], default: 'start', attribute: 'data-align', description: 'TableHead / TableCell: end for numbers.' },
    sort: { type: "'ascending' | 'descending' | 'none'", values: ['ascending', 'descending', 'none'], attribute: 'aria-sort', description: 'TableHead: the column\'s current sort.' },
    onSort: { type: '() => void', description: 'TableHead: makes the header a sort button.' },
    emphasis: { type: 'boolean', attribute: 'data-emphasis', description: 'TableCell: strong text for the key column.' },
  },
  states: ['default', 'striped', 'selected', 'sorted', 'hover', 'empty', 'compact'],
  a11y: {
    keyboard: { Tab: 'Moves between sort buttons and controls inside cells.', 'Enter / Space': 'On a sort button: toggles the sort.' },
    notes: [
      'Header cells are <th scope="col">; give row headers scope="row".',
      'Name the table: a TableCaption, or aria-label / aria-labelledby on Table.',
      'aria-sort is set only on the sorted column.',
      'Clickable rows still need a real link or button inside the row for keyboard users.',
    ],
  },
  do: ['Right-align numbers (align="end") and keep them in tabular figures.', 'Put search, filters and density controls above the table (table-toolbar pattern) and Pagination below.'],
  dont: ["Don't use a table for layout.", "Don't put a whole form in a table row; link to an edit page or open a Dialog."],
  intent: {
    purpose: 'Show records with the same fields so people can scan, compare and sort them.',
    useWhen: ['Lists of records with 3+ comparable fields', 'Admin and settings lists (members, invoices, API keys)', 'Numbers people compare across rows'],
    avoidWhen: [{ when: 'A few items with a title and description each', use: 'Card' }, { when: 'Long-form text with an occasional table', use: 'Prose' }, { when: 'Nothing to show yet', use: 'EmptyState' }],
    alternatives: ['Card', 'Prose'],
  },
  composition: {
    slots: {
      header: { accepts: ['TableHeader'] }, body: { accepts: ['TableBody'], required: true }, footer: { accepts: ['TableFooter'] },
      caption: { accepts: ['TableCaption'] }, row: { accepts: ['TableRow', 'TableEmpty'] }, cell: { accepts: ['TableHead', 'TableCell'] },
    },
    commonWith: ['Badge', 'Checkbox', 'Pagination', 'DropdownMenu', 'EmptyState', 'Skeleton'],
  },
  content: { label: 'Column headers are short nouns in sentence case ("Last active", not "LAST ACTIVE DATE/TIME").' },
  examples: ['table/Basic', 'table/Sortable', 'table/Variants'],
  antiPatterns: [{ id: 'table-in-prose', description: 'Wrapping app data in Prose to style a raw <table>; use Table.', rule: 'IMPORT_NOT_REIMPLEMENT' }],
});
