import { defineMeta } from '../../lib/meta';
export const AppShellMeta = defineMeta({
  name: 'AppShell', tier: 'T4', status: 'stable', css: '@void-ds/css/components/app-shell.css',
  description: 'The page frame of an app: a sidebar, an optional header and the main region. Stacks the sidebar above main when narrow.',
  anatomy: { root: '.void-app-shell', frame: '.void-app-shell__frame', sidebar: '.void-app-shell__sidebar', sidebarFooter: '.void-app-shell__sidebar-footer', header: '.void-app-shell__header', main: '.void-app-shell__main' },
  props: {
    sidebar: { type: "'start' | 'end' | 'none'", values: ['start', 'end', 'none'], default: 'start', attribute: 'data-sidebar', description: 'Sidebar side, or none.' },
    height: { type: "'screen' | 'auto'", values: ['screen', 'auto'], default: 'screen', attribute: 'data-height', description: 'screen fills the viewport with a sticky sidebar; auto for embedded previews.' },
  },
  states: ['sidebar-start', 'sidebar-end', 'header', 'narrow'],
  a11y: { notes: ['Landmarks: the sidebar is <aside>, the header <header>, main <main id="main">. Name the Nav inside the sidebar (aria-label).', 'Add a skip link to #main as the first focusable element on the page.'] },
  do: ['Render VoidThemeProvider, TooltipProvider and ToastProvider once, around the shell.', 'Put the account menu at the top or bottom of the sidebar, triggered by UnstyledButton + Avatar or a ghost Button.'],
  dont: ["Don't nest AppShells.", "Don't put page-specific actions in the sidebar: they go in AppShellHeader or the page header."],
  intent: {
    purpose: 'Give every page of an app the same navigation, account access and theme controls.',
    useWhen: ['Signed-in apps with several sections', 'Admin and settings areas'],
    avoidWhen: [{ when: 'A marketing or reading page', use: 'Container' }, { when: 'A centred single form (sign in)', use: 'sign-in' }],
    alternatives: ['Container'],
  },
  composition: {
    requires: ['VoidThemeProvider'],
    slots: { sidebar: { accepts: ['AppShellSidebar'] }, header: { accepts: ['AppShellHeader'] }, main: { accepts: ['AppShellMain'], required: true }, sidebarFooter: { accepts: ['AppShellSidebarFooter'] } },
    commonWith: ['Nav', 'DropdownMenu', 'Avatar', 'UnstyledButton', 'ThemeSwitcher'],
  },
  examples: ['appshell/Basic'],
});
