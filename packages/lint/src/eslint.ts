// eslint-plugin-void (`@void-ds/lint/eslint`), for apps that already run ESLint.
// Flat config:
//
//   import voidPlugin from '@void-ds/lint/eslint';
//   export default [voidPlugin.configs.recommended];
//
// The rules are parser-agnostic (plain ESTree + JSX), so any parser that reads
// your files works. Two project-wide checks (LOAD_CSS_ONCE across files,
// PROVIDERS_AT_ROOT) need the whole app and run only in `void-ds check`.
import { RULES, severityOf } from './data';
import { JSX_RULES } from './jsx/rules';
import type { VoidRule } from './types';

const plugin: {
  meta: { name: string; version: string };
  rules: Record<string, VoidRule>;
  configs: { recommended: { name: string; plugins: Record<string, unknown>; rules: Record<string, 'error' | 'warn'> } };
} = {
  meta: { name: 'eslint-plugin-void', version: '0.1.0' },
  rules: JSX_RULES,
  configs: { recommended: { name: 'void/recommended', plugins: {}, rules: {} } },
};
plugin.configs.recommended.plugins = { void: plugin };
plugin.configs.recommended.rules = Object.fromEntries(
  Object.entries(JSX_RULES).map(([name, r]) => [`void/${name}`, severityOf(RULES[r.meta.docs.voidRule]!.level) === 'error' ? 'error' : 'warn']),
);

export default plugin;
