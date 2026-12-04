import { defineMeta } from '../../lib/meta';
export const EmptyStateMeta = defineMeta({
  name: 'EmptyState', tier: 'T2', status: 'stable', css: '@void-ds/css/components/empty-state.css',
  description: 'What to show when there is nothing to show: an icon, a title, one sentence and the next step.',
  anatomy: { root: '.void-empty-state', icon: '.void-empty-state__icon', title: '.void-empty-state__title', description: '.void-empty-state__description', actions: '.void-empty-state__actions' },
  props: {
    variant: { type: "'plain' | 'dashed' | 'surface'", values: ['plain', 'dashed', 'surface'], default: 'plain', attribute: 'data-variant', description: 'dashed outlines the area; surface puts it on a raised card.' },
    size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: 'sm inside a table or panel, lg for a whole page.' },
    level: { type: '2 | 3 | 4', values: ['2', '3', '4'], default: '3', description: 'EmptyStateTitle: heading level for the outline.' },
  },
  states: ['first-use', 'no-results', 'small', 'dashed'],
  a11y: { notes: ['The title is a real heading; pick level to fit the page outline.', 'The icon is decorative (aria-hidden).'] },
  do: ['Say what will appear here and why it is useful, in one sentence.', 'Offer one primary action that creates the first item.', 'For empty search results, say what was searched for and offer to clear the filters.'],
  dont: ["Don't offer a create button on an empty search result.", "Don't blame the user (\"You haven't…\")."],
  intent: {
    purpose: 'Turn "nothing here" into the obvious next step.',
    useWhen: ['A list or table with no items yet', 'A search or filter with no results', 'A feature the user has not set up'],
    avoidWhen: [{ when: 'Something failed to load', use: 'Alert' }, { when: 'Content is still loading', use: 'Skeleton' }, { when: 'A whole page is missing', use: 'error-page' }],
    alternatives: ['Alert', 'Skeleton'],
  },
  composition: {
    slots: { icon: { accepts: ['EmptyStateIcon'] }, title: { accepts: ['EmptyStateTitle'], required: true }, description: { accepts: ['EmptyStateDescription'] }, actions: { accepts: ['EmptyStateActions'] } },
    commonWith: ['Button', 'Table', 'Card'],
  },
  content: {
    label: 'Title says what is empty ("No projects yet", "No results for “acme”"); the description says what to do.',
    examples: [{ good: 'No projects yet', bad: 'Nothing here!', why: 'Name the thing that is empty.' }],
  },
  examples: ['emptystate/FirstUse', 'emptystate/NoResults', 'emptystate/Sizes'],
});
