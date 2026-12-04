// @void-ds/lint: one rule engine for agents, editors and CI (SPEC-AGENTIC §5).
export { applyFixes, checkCss, checkProject, checkSource, collectFiles, formatJson, formatPretty, formatSarif, summarize, CSS_FILE, JS_FILE } from './check';
export type { PrettyStyle } from './check';
export type { CheckOptions, CheckResult } from './check';
export { JSX_RULES } from './jsx/rules';
export { CSS_RULE_IDS, appConfig as stylelintAppConfig } from './css/config';
export { RULES as RULE_INFO } from './data';
export type { Diagnostic, VoidRule, VoidSettings } from './types';
