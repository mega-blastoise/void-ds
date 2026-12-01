import { defineMeta } from '../../lib/meta';
export const AvatarMeta = defineMeta({ name: 'Avatar', tier: 'T4', status: 'stable', radix: 'Avatar', element: 'void-avatar', css: '@void-ds/css/components/avatar.css',
  description: 'Image with initials fallback; tones, square shape, presence dot, overlapping groups.',
  anatomy: { root: '.void-avatar', image: '.void-avatar__image', status: '.void-avatar__status', group: '.void-avatar-group' },
  props: { size: { type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", values: ['xs', 'sm', 'md', 'lg', 'xl'], default: 'md', attribute: 'data-size', description: '24 / 32 / 40 / 48 / 64px.' }, shape: { type: "'circle' | 'square'", values: ['circle', 'square'], attribute: 'data-shape', description: 'Shape.' }, tone: { type: 'Tone', attribute: 'data-tone', description: 'Fallback colour.' }, status: { type: 'boolean | Tone', description: 'Presence dot.' } },
  states: ['image', 'fallback', 'status', 'group', 'overflow'], a11y: { notes: ['Pass alt for meaningful images; decorative avatars next to a name can keep alt="".', 'The status dot has role="img" and a label.'] },
  do: ['Show at most 3–4 avatars in a group, then an overflow chip.'], dont: [],
  intent: {
    purpose: 'Represent a person or entity compactly, with an initials fallback when there is no image.',
    useWhen: ['Author bylines', 'Account menu triggers', 'Member lists and presence'],
    avoidWhen: [{ when: 'Showing a status label without a person', use: 'Badge' }],
    alternatives: ['Badge'],
  },
  composition: {
    commonWith: ['DropdownMenu', 'Text'],
  },
  examples: ['avatar/Sizes', 'avatar/TonesAndStatus', 'avatar/Group'],
  antiPatterns: [{ id: 'status-without-label', description: 'A status dot without statusLabel is invisible to screen readers.' }],
});
