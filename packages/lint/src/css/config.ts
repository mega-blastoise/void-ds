// Stylelint config for CSS in apps that consume Void DS (`@void-ds/lint/stylelint-app`).
// Not for Void's own component CSS: that uses `@void-ds/lint/stylelint`, which
// enforces the .void-* naming grammar instead.
import type { Config } from 'stylelint';
import { RULES, severityOf } from '../data';
import { CSS_PLUGINS } from './plugins';

const sev = (id: string) => severityOf(RULES[id]!.level);
const tag = (id: string, text: string) => ({ message: `${text} (${id})`, severity: sev(id) });

/** Stylelint rule name → rules v2 ID, for every rule this config turns on. */
export const CSS_RULE_IDS: Record<string, string> = {
  'color-no-hex': 'NO_RAW_COLOR',
  'color-named': 'NO_RAW_COLOR',
  'function-disallowed-list': 'NO_RAW_COLOR',
  'declaration-no-important': 'NO_IMPORTANT',
  ...Object.fromEntries(CSS_PLUGINS.map((p) => [p.ruleName, p.id])),
};

const RAW_COLOR = 'Colour literal; use a --void-sys-color-* role';
export const appConfig: Config = {
  plugins: CSS_PLUGINS.map((p) => p.plugin),
  rules: {
    'color-no-hex': [true, tag('NO_RAW_COLOR', RAW_COLOR)],
    'color-named': ['never', { ...tag('NO_RAW_COLOR', RAW_COLOR), ignore: ['inside-function'] }],
    'function-disallowed-list': [['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'], tag('NO_RAW_COLOR', RAW_COLOR)],
    'declaration-no-important': [true, tag('NO_IMPORTANT', '!important is never needed against Void: its CSS is layered, so unlayered CSS already wins')],
    ...Object.fromEntries(CSS_PLUGINS.map((p) => [p.ruleName, [true, { severity: sev(p.id) }]])),
  },
};

export default appConfig;
