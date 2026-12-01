import { defineMeta } from '../../lib/meta';
export const NavMeta = defineMeta({ name: 'Nav', tier: 'T4', status: 'stable', radix: 'NavigationMenu (optional, for flyouts)', element: 'void-nav', css: '@void-ds/css/components/nav.css',
  description: 'Navbar or sidebar. Items in body text, hover fill, current item strong with an accent indicator.',
  anatomy: { root: '.void-nav', heading: '.void-nav__heading', link: '.void-navlink', count: '.void-navlink__count' },
  props: { orientation: { type: "'horizontal' | 'vertical'", values: ['horizontal', 'vertical'], default: 'horizontal', attribute: 'data-orientation', description: 'Navbar or sidebar.' }, active: { type: 'boolean', attribute: 'aria-current="page" + data-active', description: 'Current page.' } },
  states: ['default', 'hover', 'active', 'focus'], a11y: { notes: ['Give each nav an aria-label when there is more than one.', 'Exactly one link per nav has aria-current="page".'] },
  do: ['Use NavLink asChild with your router link.'], dont: ["Don't use Tabs for page navigation."],
  intent: {
    purpose: 'Move between the top-level sections of an app or site.',
    useWhen: ['App sidebars', 'Header navigation', 'Docs tables of contents'],
    avoidWhen: [{ when: 'Switching views of one object in place', use: 'Tabs' }, { when: 'Showing hierarchy', use: 'Breadcrumb' }],
    alternatives: ['Tabs', 'Breadcrumb'],
  },
  composition: {
    slots: { link: { accepts: ['NavLink'], required: true }, heading: { accepts: ['NavHeading'] } },
  },
  examples: ['nav/Horizontal', 'nav/Vertical'],
});
