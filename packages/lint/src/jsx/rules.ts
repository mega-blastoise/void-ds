// eslint-plugin-void rules (SPEC-AGENTIC §5.1). Written against ESLint's rule API
// (create(context) → visitors) so the same objects run inside ESLint and in the
// oxc runner behind `void-ds check` and MCP `void_validate`.
//
// Every message ends with its rules v2 ID; `fix` hints come from @void-ds/knowledge.
import {
  COMPONENTS, RULES, closestVar, colorLiteral, isColorProp, isKnownVar, isSpacingProp, rawLength,
  roleMismatch, roleUseOf, spaceToken, spaceValue, statusRole,
} from '../data';
import type { Node, VoidRule } from '../types';
import {
  attr, childText, hasAny, hasSpread, isFunction, isIntrinsic, jsxAncestors, jsxName, propKey, staticAttr,
  stringsIn, styleOwner, valuesOf, voidNames, walk,
} from './ast';

const DOCS = 'https://mega-blastoise.github.io/void-ds/get-started/rules/#rule-';
function rule(id: string, description: string, create: VoidRule['create'], fixable = false): VoidRule {
  if (!RULES[id]) throw new Error(`unknown rules v2 id ${id}`);
  return {
    meta: {
      type: RULES[id].level.startsWith('MUST') ? 'problem' : 'suggestion',
      docs: { description, voidRule: id, url: DOCS + id.toLowerCase().replace(/_/g, '-') },
      ...(fixable ? { fixable: 'code' as const } : {}),
      schema: [],
    },
    create,
  };
}
const msg = (id: string, text: string) => `${text} (${id})`;

// ── colour & tokens ──────────────────────────────────────────────────────────

const TW_COLOR = /(?:^|:)(?:text|bg|border(?:-[trblxy])?|ring|fill|stroke|from|via|to|outline|decoration|divide|accent|caret|shadow)-(?:\[(?:#|rgb|hsl|oklch|color)[^\]]*\]|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}|black|white)(?:\/\d+)?$/;
const TW_SPACE = /(?:^|:)-?(?:p[trblxy]?|m[trblxy]?|gap(?:-[xy])?|space-[xy])-\[\d*\.?\d+(?:px|rem|em)\]$/;

const classTokens = (open: Node) =>
  stringsIn(attr(open, 'className')?.value ?? attr(open, 'class')?.value).flatMap(({ text, node }) =>
    text.split(/\s+/).filter(Boolean).map((cls) => ({ cls, node })));

export const noRawColor = rule('NO_RAW_COLOR', 'Disallow colour literals in style objects and Tailwind colour classes.', (ctx) => ({
  Property(p) {
    const key = propKey(p);
    if (!key || !isColorProp(key) || styleOwner(p) === undefined) return;
    for (const { value, node } of valuesOf(p.value)) {
      const lit = typeof value === 'string' ? colorLiteral(value) : undefined;
      if (lit) ctx.report({ node, message: msg('NO_RAW_COLOR', `Raw colour "${lit}" in \`${key}\`; use a --void-sys-color-* role`) });
    }
  },
  JSXOpeningElement(open) {
    for (const { cls, node } of classTokens(open))
      if (TW_COLOR.test(cls)) ctx.report({ node, message: msg('NO_RAW_COLOR', `Colour class "${cls}" bypasses Void tokens; use a component tone or a --void-sys-color-* role`) });
  },
}));

/** A string rendered as text (`<Pre>{'--_void-x'}</Pre>`) is content, not a style or token reference. */
const isTextContent = (n: Node) => n.parent?.type === 'JSXExpressionContainer' && n.parent.parent?.type === 'JSXElement';

export const knownTokens = rule('KNOWN_TOKENS', 'Disallow references to --void-* names that do not exist.', (ctx) => {
  const check = (text: string, node: Node, template: boolean) => {
    for (const m of text.matchAll(/--void-[a-z0-9-]*[a-z0-9]/g)) {
      const end = m.index! + m[0].length;
      if (text[end] === '-' || text[end] === '*' || (template && end === text.length)) continue; // prefixes and patterns
      if (!isKnownVar(m[0])) {
        const near = closestVar(m[0]);
        ctx.report({ node, message: msg('KNOWN_TOKENS', `${m[0]} is not a Void token or variable${near ? `; did you mean ${near}?` : ''}`) });
      }
    }
  };
  return {
    Literal(n) { if (typeof n.value === 'string' && n.value.includes('--void-') && !isTextContent(n)) check(n.value, n, false); },
    TemplateLiteral(n) { if (!isTextContent(n)) for (const q of n.quasis) if ((q.value.cooked ?? '').includes('--void-')) check(q.value.cooked, n, true); },
  };
});

export const noPrivateVars = rule('NO_PRIVATE_VARS', 'Disallow setting --_void-* private state variables.', (ctx) => ({
  Literal(n) {
    if (typeof n.value === 'string' && /--_void-[a-z]/.test(n.value) && !isTextContent(n))
      ctx.report({ node: n, message: msg('NO_PRIVATE_VARS', `${/--_void-[a-z0-9-]+/.exec(n.value)![0]} is private to @void-ds/css; set the public --void-* variable`) });
  },
}));

export const tokenRoleMatch = rule('TOKEN_ROLE_MATCH', 'Disallow colour roles used for a property they were not made for.', (ctx) => ({
  Property(p) {
    const key = propKey(p);
    const use = key && roleUseOf(key);
    if (!use || styleOwner(p) === undefined) return;
    for (const { value, node } of valuesOf(p.value)) {
      const bad = typeof value === 'string' ? roleMismatch(use, value) : undefined;
      if (bad) ctx.report({ node, message: msg('TOKEN_ROLE_MATCH', `--void-sys-color-${bad.role} is a ${bad.family === 'bg' ? 'background' : bad.family} role, used here for ${use === 'bg' ? 'a background' : use} (\`${key}\`)`) });
    }
  },
}));

export const toneNotColor = rule('USE_TONE_NOT_COLOR', 'Require `tone` / `data-tone` instead of hand-picked status colours.', (ctx) => {
  const names = voidNames(ctx);
  return {
    Program: names.Program,
    Property(p) {
      const key = propKey(p);
      if (!key || !isColorProp(key) || key.startsWith('--')) return;
      const owner = styleOwner(p);
      if (owner === undefined) return;
      const comp = owner ? names.of(owner.name) : undefined;
      if (comp && COMPONENTS[comp]?.tone) {
        ctx.report({ node: p, message: msg('USE_TONE_NOT_COLOR', `${comp} takes \`tone\`; don't colour it with \`style.${key}\``) });
        return;
      }
      for (const { value, node } of valuesOf(p.value)) {
        const role = typeof value === 'string' ? statusRole(value) : undefined;
        if (role) ctx.report({ node, message: msg('USE_TONE_NOT_COLOR', `Status colour --void-sys-color-${role} set by hand; use \`tone\` on the component or \`data-tone\` on the element`) });
      }
    },
  };
});

// ── spacing ──────────────────────────────────────────────────────────────────

export const noRawSpacing = rule('NO_RAW_SPACING', 'Disallow raw px/rem spacing; use Stack/Grid gaps or --void-sys-space-*.', (ctx) => ({
  Property(p) {
    const key = propKey(p);
    if (!key || !isSpacingProp(key) || styleOwner(p) === undefined) return;
    for (const { value, node } of valuesOf(p.value)) {
      const raw = rawLength(value);
      if (!raw) continue;
      const token = node.type === 'Literal' ? spaceValue(value) : undefined;
      ctx.report({
        node,
        message: msg('NO_RAW_SPACING', `Raw spacing ${raw} in \`${key}\`; use ${spaceToken(raw) ?? 'a --void-sys-space-* step'} (or Stack/Grid \`gap\`)`),
        ...(token ? { fix: (fixer) => fixer.replaceText(node, `'${token}'`) } : {}),
      });
    }
  },
  JSXOpeningElement(open) {
    for (const { cls, node } of classTokens(open))
      if (TW_SPACE.test(cls)) ctx.report({ node, message: msg('NO_RAW_SPACING', `Arbitrary spacing class "${cls}"; use Stack/Grid \`gap\` or --void-sys-space-*`) });
  },
}), true);

// ── components ───────────────────────────────────────────────────────────────

const RAW: Record<string, string> = {
  button: 'Button, IconButton, or UnstyledButton for a custom trigger', dialog: 'Dialog', table: 'Table', select: 'Select', textarea: 'Textarea',
  progress: 'Progress', label: 'Choice (around a checkbox, radio or switch) or Label',
};
const RAW_INPUT: Record<string, string> = {
  checkbox: 'Checkbox', radio: 'RadioGroup + Radio', text: 'Input', email: 'Input', password: 'Input',
  search: 'Input', number: 'Input', tel: 'Input', url: 'Input',
};
const RAW_ROLE: Record<string, string> = {
  tab: 'Tabs', tablist: 'Tabs', tabpanel: 'Tabs', dialog: 'Dialog', alertdialog: 'AlertDialog', switch: 'Switch',
  menu: 'DropdownMenu', menuitem: 'DropdownMenu', tooltip: 'Tooltip', progressbar: 'Progress',
  checkbox: 'Checkbox', radio: 'RadioGroup', radiogroup: 'RadioGroup',
};

export const importNotReimplement = rule('IMPORT_NOT_REIMPLEMENT', 'Disallow re-creating Void components from raw elements or copied void-* classes.', (ctx) => ({
  JSXOpeningElement(open) {
    if (!isIntrinsic(open.name)) return;
    const tag = open.name.name as string;
    const role = staticAttr(attr(open, 'role'));
    let use = tag === 'input' ? RAW_INPUT[String(staticAttr(attr(open, 'type')) ?? 'text')] : RAW[tag];
    if (!use && typeof role === 'string') use = RAW_ROLE[role];
    if (use) {
      const what = typeof role === 'string' && RAW_ROLE[role] && !RAW[tag] ? `<${tag} role="${role}">` : `<${tag}>`;
      ctx.report({ node: open, message: msg('IMPORT_NOT_REIMPLEMENT', `Raw ${what} re-implements Void's ${use}; import it from @void-ds/react`) });
      return;
    }
    const copied = classTokens(open).find(({ cls }) => /^void-[a-z]/.test(cls));
    if (copied) ctx.report({ node: copied.node, message: msg('IMPORT_NOT_REIMPLEMENT', `<${tag} className="${copied.cls}"> copies Void's CSS contract; render the Void component instead`) });
  },
}));

export const manifestProps = rule('MANIFEST_PROPS', 'Require prop values the component manifest lists.', (ctx) => {
  const names = voidNames(ctx);
  return {
    Program: names.Program,
    JSXOpeningElement(open) {
      const comp = names.of(open.name);
      const enums = comp ? COMPONENTS[comp]?.enums : undefined;
      if (!enums) return;
      for (const [prop, values] of Object.entries(enums)) {
        const a = attr(open, prop);
        const v = staticAttr(a);
        if (a && (typeof v === 'string' || typeof v === 'number') && !values.includes(String(v)))
          ctx.report({ node: a, message: msg('MANIFEST_PROPS', `${comp} ${prop}=${JSON.stringify(v)} is not a Void value; use ${values.map((x) => JSON.stringify(x)).join(' | ')}`) });
      }
    },
  };
});

export const iconButtonLabel = rule('ICON_BUTTON_LABEL', 'Require an accessible name on icon-only buttons.', (ctx) => {
  const names = voidNames(ctx);
  const LABELS = ['aria-label', 'aria-labelledby', 'title'];
  return {
    Program: names.Program,
    JSXElement(el) {
      const open = el.openingElement;
      const comp = names.of(open.name);
      if (!comp || hasSpread(open) || hasAny(open, LABELS)) return;
      if (comp === 'IconButton') ctx.report({ node: open, message: msg('ICON_BUTTON_LABEL', 'IconButton needs an aria-label') });
      else if (comp === 'Button' && !attr(open, 'asChild')) {
        const t = childText(el);
        if (attr(open, 'iconOnly') || (!t.text && !t.dynamic && t.icons > 0))
          ctx.report({ node: open, message: msg('ICON_BUTTON_LABEL', 'Icon-only Button has no accessible name; use <IconButton aria-label="…">') });
      }
    },
  };
});

const DIALOGS: Record<string, string> = { DialogContent: 'DialogTitle', AlertDialogContent: 'AlertDialogTitle' };
export const dialogHasTitle = rule('DIALOG_HAS_TITLE', 'Require a DialogTitle / AlertDialogTitle in every dialog.', (ctx) => {
  const names = voidNames(ctx);
  return {
    Program: names.Program,
    JSXElement(el) {
      const comp = names.of(el.openingElement.name);
      const title = comp && DIALOGS[comp];
      if (!title || hasSpread(el.openingElement)) return;
      let found = false, unknown = false;
      for (const child of el.children as Node[]) walk(child, (n) => {
        if (found || unknown) return false;
        if (n.type === 'JSXElement') {
          const c = names.of(n.openingElement.name);
          if (c === title || c === 'DialogTitle' || c === 'AlertDialogTitle') { found = true; return false; }
          // a non-Void component could render the title itself
          if (!c && !isIntrinsic(n.openingElement.name)) { unknown = true; return false; }
        }
        if (n.type === 'JSXExpressionContainer' && /^(Identifier|MemberExpression)$/.test(n.expression.type)) { unknown = true; return false; }
        if (isFunction(n)) return false;
      });
      if (!found && !unknown)
        ctx.report({ node: el.openingElement, message: msg('DIALOG_HAS_TITLE', `${comp} has no ${title}; add one (wrap it in VisuallyHidden if the design shows none)`) });
    },
  };
});

const FIELD_CONTROLS = new Set(['Input', 'Textarea', 'SelectTrigger']);
const CHOICE_CONTROLS = new Set(['Checkbox', 'Switch', 'Radio']);
export const fieldWiring = rule('FIELD_WIRING', 'Require form controls inside Field (or Choice) so labels and messages are wired.', (ctx) => {
  const names = voidNames(ctx);
  return {
    Program: names.Program,
    JSXOpeningElement(open) {
      const comp = names.of(open.name);
      const isField = comp && FIELD_CONTROLS.has(comp);
      const isChoice = comp && (CHOICE_CONTROLS.has(comp) || comp === 'RadioGroup');
      if (!isField && !isChoice) return;
      if (hasSpread(open) || hasAny(open, ['aria-label', 'aria-labelledby'])) return;
      const ok = isField ? ['Field', 'FieldRow'] : comp === 'RadioGroup' ? ['Field', 'Fieldset'] : ['Choice', 'Field', 'RadioGroup'];
      let parents = 0;
      for (const anc of jsxAncestors(open.parent!)) {
        parents++;
        const c = names.of(anc.openingElement.name);
        if (c && ok.includes(c)) return;
        if (isIntrinsic(anc.openingElement.name) && jsxName(anc.openingElement.name) === 'label') return;
        if (!c && !isIntrinsic(anc.openingElement.name)) return; // a wrapper component may provide the Field
      }
      if (parents === 0) return; // the control is this component's root: its caller wraps it
      ctx.report({
        node: open,
        message: msg('FIELD_WIRING', isField
          ? `${comp === 'SelectTrigger' ? 'Select' : comp} is not inside a <Field> with a <Label>; wrap it (or give it an aria-label)`
          : `${comp} is not inside a <Choice> (or <Field>); wrap it so its label is wired`),
      });
    },
  };
});

const LABELLED = new Set(['Button', 'DropdownMenuItem', 'AlertDialogAction', 'ToastAction']);
const GENERIC = /^(ok|okay|yes|no|submit|click here|here|go)$/i;
const STOP = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'by', 'as', 'at', 'from', 'all']);
const UI_NOUNS = new Set(['Changes', 'Project', 'File', 'Files', 'Account', 'Item', 'Items', 'Settings', 'Profile', 'Draft', 'Message', 'User', 'Team', 'Workspace', 'Password', 'Email', 'Comment', 'Post', 'Page', 'Document', 'More', 'Details', 'Now', 'Member', 'Invite', 'Order', 'Report']);
export const labelVerbFirst = rule('LABEL_VERB_FIRST', 'Prefer verb-first, sentence-case button and menu labels.', (ctx) => {
  const names = voidNames(ctx);
  return {
    Program: names.Program,
    JSXElement(el) {
      const comp = names.of(el.openingElement.name);
      if (!comp || !LABELLED.has(comp) || attr(el.openingElement, 'asChild')) return;
      const { text, dynamic } = childText(el);
      if (!text || dynamic) return;
      const bare = text.replace(/[.!…]+$/, '');
      if (GENERIC.test(bare)) {
        ctx.report({ node: el.openingElement, message: msg('LABEL_VERB_FIRST', `"${text}" doesn't say what happens; name the action ("Save changes", "Delete project")`) });
        return;
      }
      const rest = bare.split(' ').slice(1).filter((w) => !STOP.has(w.toLowerCase()));
      const caps = rest.filter((w) => /^[A-Z][a-z]+$/.test(w));
      if (caps.length && caps.length === rest.length && (rest.length >= 2 || UI_NOUNS.has(caps[0]!)))
        ctx.report({ node: el.openingElement, message: msg('LABEL_VERB_FIRST', `"${text}" is Title Case; use sentence case ("${bare[0]}${bare.slice(1).toLowerCase()}")`) });
    },
  };
});

const OVERLAYS = new Set(['DialogContent', 'AlertDialogContent', 'PopoverContent', 'DropdownMenuContent']);
export const onePrimaryPerView = rule('PRIMARY_ONCE', 'Prefer one solid (primary) Button per view.', (ctx) => {
  const names = voidNames(ctx);
  // bucket (function or overlay) → solid buttons seen, with the branches they live in
  const seen = new Map<Node, { node: Node; path: Map<Node, Node> }[]>();
  return {
    Program: names.Program,
    JSXOpeningElement(open) {
      if (names.of(open.name) !== 'Button') return;
      const v = attr(open, 'variant');
      if (v ? staticAttr(v) !== 'solid' : hasSpread(open)) return; // a spread may carry the variant
      let bucket: Node | undefined;
      const path = new Map<Node, Node>(); // branching node → the branch this button is in
      let child: Node = open.parent!;
      for (let n = child.parent; n; child = n, n = n.parent) {
        if (n.type === 'ConditionalExpression' || n.type === 'IfStatement' || n.type === 'SwitchCase' || n.type === 'LogicalExpression') path.set(n, child);
        if (n.type === 'ReturnStatement') path.set(n, n);
        if (n.type === 'JSXElement' && OVERLAYS.has(names.of(n.openingElement.name) ?? '')) { bucket = n; break; }
        if (isFunction(n)) { bucket = n; break; }
      }
      if (!bucket) return;
      const prior = seen.get(bucket) ?? [];
      const exclusive = (a: Map<Node, Node>, b: Map<Node, Node>) => {
        for (const [k, side] of a) {
          if (k.type === 'ReturnStatement') { if ([...b.keys()].some((r) => r.type === 'ReturnStatement' && r !== k)) return true; continue; }
          if (k.type === 'LogicalExpression') continue;
          if (b.has(k) && b.get(k) !== side) return true;
        }
        return false;
      };
      if (prior.some((p) => !exclusive(p.path, path)))
        ctx.report({ node: open, message: msg('PRIMARY_ONCE', 'Second solid Button in this view; make it variant="secondary" (or ghost in toolbars)') });
      prior.push({ node: open, path });
      seen.set(bucket, prior);
    },
  };
});

export const loadCssOnce = rule('LOAD_CSS_ONCE', 'Disallow importing component CSS next to the full @void-ds/css stylesheet.', (ctx) => ({
  Program(program) {
    const imports = (program.body as Node[]).filter((s) => s.type === 'ImportDeclaration' && /^@void-ds\/css(\/|$)/.test(s.source.value));
    if (!imports.some((s) => s.source.value === '@void-ds/css' || s.source.value === '@void-ds/css/min')) return;
    for (const s of imports) if (s.source.value.startsWith('@void-ds/css/components/'))
      ctx.report({ node: s, message: msg('LOAD_CSS_ONCE', `${s.source.value} is already in @void-ds/css; import the stylesheet once`) });
  },
}));

/** ESLint rule name (void/<name>) → rule. */
export const JSX_RULES: Record<string, VoidRule> = {
  'import-not-reimplement': importNotReimplement,
  'load-css-once': loadCssOnce,
  'no-raw-color': noRawColor,
  'known-tokens': knownTokens,
  'manifest-props': manifestProps,
  'tone-not-color': toneNotColor,
  'token-role-match': tokenRoleMatch,
  'field-wiring': fieldWiring,
  'no-raw-spacing': noRawSpacing,
  'one-primary-per-view': onePrimaryPerView,
  'icon-button-label': iconButtonLabel,
  'dialog-has-title': dialogHasTitle,
  'no-private-vars': noPrivateVars,
  'label-verb-first': labelVerbFirst,
};
