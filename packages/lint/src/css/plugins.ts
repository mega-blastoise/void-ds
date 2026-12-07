// Stylelint plugins for app CSS (SPEC-AGENTIC §5.1). They share the colour-role,
// token and spacing knowledge in ../data with the JSX rules, so CSS and style
// objects are judged the same way.
import stylelint, { type Rule } from 'stylelint';
import valueParser from 'postcss-value-parser';
import {
  closestVar, isKnownVar, isSpacingProp, rawLength, roleMismatch, roleUseOf, spaceToken,
} from '../data';

const { createPlugin, utils: { report, ruleMessages } } = stylelint;
const DOCS = 'https://mega-blastoise.github.io/void-ds/get-started/rules/#rule-';

function plugin(name: string, id: string, check: (decl: import('postcss').Declaration, emit: (message: string, fix?: () => void, word?: string) => void) => void, fixable = false) {
  const ruleName = `void/${name}`;
  const messages = ruleMessages(ruleName, { found: (m: string) => `${m} (${id})` });
  const rule: Rule = (primary) => (root, result) => {
    if (!primary) return;
    root.walkDecls((decl) => {
      check(decl, (message, fix, word) =>
        // fix as { apply, node } so Stylelint can also compute edit info (computeEditInfo) for agents
        report({ ruleName, result, node: decl, message: messages.found(message), ...(word ? { word } : {}), ...(fix ? { fix: { apply: fix, node: decl } } : {}) }));
    });
  };
  rule.ruleName = ruleName;
  rule.messages = messages;
  rule.meta = { url: DOCS + id.toLowerCase().replace(/_/g, '-'), ...(fixable ? { fixable: true } : {}) };
  return { plugin: createPlugin(ruleName, rule), ruleName, id };
}

export const noRawSpacing = plugin('no-raw-spacing', 'NO_RAW_SPACING', (decl, emit) => {
  if (!isSpacingProp(decl.prop)) return;
  const raw = rawLength(decl.value);
  if (!raw) return;
  const parsed = valueParser(decl.value);
  const fixable = parsed.nodes.filter((n) => n.type === 'word').every((n) => n.value === '0' || n.value === 'auto' || spaceToken(n.value));
  emit(`Raw spacing ${raw} in \`${decl.prop}\`; use ${spaceToken(raw) ?? 'a --void-sys-space-* step'}`,
    fixable ? () => {
      parsed.walk((n) => { if (n.type === 'word' && spaceToken(n.value)) n.value = spaceToken(n.value)!; });
      decl.value = parsed.toString();
    } : undefined, raw);
}, true);

export const noRefOverride = plugin('no-ref-override', 'OVERRIDE_SYS_NOT_REF', (decl, emit) => {
  if (decl.prop.startsWith('--void-ref-')) emit(`${decl.prop} is a primitive; override the --void-sys-* role instead`);
});

export const noPrivateVars = plugin('no-private-vars', 'NO_PRIVATE_VARS', (decl, emit) => {
  if (decl.prop.startsWith('--_void-')) emit(`${decl.prop} is private to @void-ds/css; set the public --void-* variable`);
});

export const knownTokens = plugin('known-tokens', 'KNOWN_TOKENS', (decl, emit) => {
  const names = new Set<string>();
  if (decl.prop.startsWith('--void-')) names.add(decl.prop);
  for (const m of decl.value.matchAll(/--void-[a-z0-9-]*[a-z0-9]/g)) names.add(m[0]);
  for (const n of names) if (!isKnownVar(n)) {
    const near = closestVar(n);
    emit(`${n} is not a Void token or variable${near ? `; did you mean ${near}?` : ''}`, undefined, n);
  }
});

export const tokenRoleMatch = plugin('token-role-match', 'TOKEN_ROLE_MATCH', (decl, emit) => {
  const use = roleUseOf(decl.prop);
  const bad = use && roleMismatch(use, decl.value);
  if (use && bad) emit(`--void-sys-color-${bad.role} is a ${bad.family === 'bg' ? 'background' : bad.family} role, used here for ${use === 'bg' ? 'a background' : use} (\`${decl.prop}\`)`, undefined, bad.role);
});

const PAINT = /^(color|background|border|outline|box-shadow|text-shadow|text-decoration|text-underline|font|letter-spacing|line-height|opacity|fill|stroke|accent-color|caret-color)/;
export const noForkComponentCss = plugin('no-fork-component-css', 'OVERRIDE_VIA_COMP_VAR', (decl, emit) => {
  const sel = decl.parent?.type === 'rule' ? (decl.parent as import('postcss').Rule).selector : '';
  // paint & type only: placing a component (margin, size, display, grid…) in its context is the app's job
  if (/\.void-[a-z]/.test(sel) && PAINT.test(decl.prop))
    emit(`\`${sel}\` restyles Void internals with \`${decl.prop}\`; set the component's public --void-* variable on a wrapper instead`);
});

export const CSS_PLUGINS = [noRawSpacing, noRefOverride, noPrivateVars, knownTokens, tokenRoleMatch, noForkComponentCss];
