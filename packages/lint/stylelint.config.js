// @void-ds/lint · Stylelint config for Void DS CSS (SPEC §9.4 lint:css).
// Built-in rules only; the token-aware checks live in check-refs.ts.
/** @type {import('stylelint').Config} */
export default {
  rules: {
    // Colour literals belong in @void-ds/tokens (fixes A4). color-mix() over tokens is fine.
    'color-no-hex': true,
    'color-named': ['never', { ignore: ['inside-function'] }],
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'],
    // Consumers never need !important; Void DS never uses it (one sanctioned exception, disabled inline).
    'declaration-no-important': true,
    // Naming grammar (SPEC §5.2, §6.2).
    'selector-class-pattern': ['^void-[a-z0-9-]+(__[a-z0-9-]+)?$', { message: 'Classes are .void-{block} or .void-{block}__{part}' }],
    // --radix-* are read-only variables Radix sets on its content (transform origins).
    'custom-property-pattern': ['^(_?void|radix)-[a-z0-9-]+$', { message: 'Custom properties are --void-* (public) or --_void-* (private state)' }],
    'selector-id-pattern': '^$',
    'selector-max-id': 0,
    // Flat specificity (SPEC §6.2 targets ≤ 0,2,0; this ceiling locks today's worst case).
    'selector-max-specificity': '0,4,2',
    'declaration-block-no-duplicate-properties': [true, { ignore: ['consecutive-duplicates-with-different-syntaxes'] }],
    'block-no-empty': true,
    'no-duplicate-at-import-rules': true,
    'property-no-unknown': true,
    'at-rule-no-unknown': true,
    'function-no-unknown': true,
    'unit-no-unknown': true,
  },
};
