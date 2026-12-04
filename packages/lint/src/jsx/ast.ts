// ESTree/JSX helpers shared by the JSX rules. Parser-agnostic: they read only
// standard ESTree + JSX node shapes, so the same rules run on oxc-parser (our
// runner) and on espree / typescript-eslint (inside ESLint).
import { EXPORTS } from '../data';
import type { Node, RuleContext } from '../types';

/** Resolves JSX element names to @void-ds/react export names, following the file's imports. */
export function voidNames(ctx: RuleContext) {
  const local = new Map<string, string>();
  const namespaces = new Set<string>();
  const sources = new Set(['@void-ds/react', ...(ctx.settings.void?.sources ?? [])]);
  const assume = ctx.settings.void?.assumeVoid === true;
  return {
    Program(program: Node) {
      for (const s of program.body as Node[]) {
        if (s.type !== 'ImportDeclaration' || !sources.has(s.source.value)) continue;
        for (const sp of s.specifiers as Node[]) {
          if (sp.type === 'ImportSpecifier') local.set(sp.local.name, sp.imported.name ?? sp.imported.value);
          else if (sp.type === 'ImportNamespaceSpecifier') namespaces.add(sp.local.name);
        }
      }
    },
    /** The Void export a JSX name refers to (`B` imported as Button → 'Button'), else undefined. */
    of(name: Node | undefined): string | undefined {
      if (!name) return undefined;
      if (name.type === 'JSXIdentifier') {
        if (local.has(name.name)) return local.get(name.name);
        return assume && EXPORTS.has(name.name) ? name.name : undefined;
      }
      if (name.type === 'JSXMemberExpression' && name.object.type === 'JSXIdentifier' && namespaces.has(name.object.name))
        return name.property.name;
      return undefined;
    },
  };
}

/** `button`, `Button`, `UI.Button`. */
export function jsxName(name: Node): string {
  if (name.type === 'JSXIdentifier') return name.name;
  if (name.type === 'JSXMemberExpression') return `${jsxName(name.object)}.${name.property.name}`;
  if (name.type === 'JSXNamespacedName') return `${name.namespace.name}:${name.name.name}`;
  return '';
}
export const isIntrinsic = (name: Node): boolean => name.type === 'JSXIdentifier' && /^[a-z]/.test(name.name);

export const attr = (open: Node, name: string): Node | undefined =>
  (open.attributes as Node[]).find((a) => a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier' && a.name.name === name);
export const hasSpread = (open: Node): boolean => (open.attributes as Node[]).some((a) => a.type === 'JSXSpreadAttribute');
export const hasAny = (open: Node, names: string[]): boolean => names.some((n) => attr(open, n));

/** A statically known attribute value: `a="x"` → 'x', `a={3}` → 3, bare `a` → true. */
export function staticAttr(a: Node | undefined): string | number | boolean | undefined {
  if (!a) return undefined;
  if (a.value == null) return true;
  if (a.value.type === 'JSXExpressionContainer') return staticExpr(a.value.expression);
  return staticExpr(a.value);
}
export function staticExpr(e: Node | undefined): string | number | boolean | undefined {
  if (!e) return undefined;
  if (e.type === 'Literal' && ['string', 'number', 'boolean'].includes(typeof e.value)) return e.value;
  if (e.type === 'TemplateLiteral' && e.expressions.length === 0) return e.quasis[0].value.cooked;
  if (e.type === 'UnaryExpression' && e.operator === '-' && e.argument.type === 'Literal') return -e.argument.value;
  return undefined;
}

/** Every static string fragment in an expression (className={cx('a', on && 'b', { c: x })}). */
export function stringsIn(e: Node | undefined, out: { text: string; node: Node }[] = []): { text: string; node: Node }[] {
  if (!e) return out;
  switch (e.type) {
    case 'Literal': if (typeof e.value === 'string') out.push({ text: e.value, node: e }); break;
    case 'TemplateLiteral': for (const q of e.quasis) out.push({ text: q.value.cooked ?? '', node: e }); break;
    case 'JSXExpressionContainer': stringsIn(e.expression, out); break;
    case 'ConditionalExpression': stringsIn(e.consequent, out); stringsIn(e.alternate, out); break;
    case 'LogicalExpression': stringsIn(e.left, out); stringsIn(e.right, out); break;
    case 'CallExpression': for (const a of e.arguments) stringsIn(a, out); break;
    case 'ArrayExpression': for (const a of e.elements) stringsIn(a ?? undefined, out); break;
    case 'ObjectExpression':
      for (const p of e.properties) if (p.type === 'Property' && !p.computed) stringsIn(p.key, out);
      break;
  }
  return out;
}

/** Static values a style property can take (`cond ? 8 : 12` → [8, 12]). */
export function valuesOf(e: Node | undefined): { value: string | number; node: Node }[] {
  if (!e) return [];
  if (e.type === 'Literal' && (typeof e.value === 'string' || typeof e.value === 'number')) return [{ value: e.value, node: e }];
  if (e.type === 'TemplateLiteral') return [{ value: e.quasis.map((q: Node) => q.value.cooked ?? '').join(' '), node: e }];
  if (e.type === 'ConditionalExpression') return [...valuesOf(e.consequent), ...valuesOf(e.alternate)];
  if (e.type === 'LogicalExpression') return [...valuesOf(e.left), ...valuesOf(e.right)];
  if (e.type === 'TSAsExpression' || e.type === 'TSSatisfiesExpression') return valuesOf(e.expression);
  return [];
}

export function propKey(p: Node): string | undefined {
  if (p.type !== 'Property' || p.computed) return undefined;
  if (p.key.type === 'Identifier') return p.key.name;
  if (p.key.type === 'Literal' && typeof p.key.value === 'string') return p.key.value;
  return undefined;
}

const STYLE_ATTR = /^(style|sx|css)$/;
const STYLE_NAME = /(^|[a-z])(styles?|sx|css)$|^(styles?|sx|css)/i;
const STYLE_CALL = /^(styled|css|sx|style|makeStyles|createStyles|keyframes)/;

/**
 * If this Property sits in a style-like object, return the JSX element that owns it (or null when the
 * object is style-like but not a JSX attribute: `const styles = {…}`, `styled.div({…})`, `x satisfies VoidCSSVars`).
 * Returns undefined for objects that are not styles (configs, props, data).
 */
export function styleOwner(p: Node): Node | null | undefined {
  let obj: Node | undefined = p.parent;
  // climb nested style objects: { root: { padding: 8 } }
  while (obj?.parent?.type === 'Property' && obj.parent.parent?.type === 'ObjectExpression') obj = obj.parent.parent;
  let up = obj?.parent;
  while (up && (up.type === 'TSAsExpression' || up.type === 'TSSatisfiesExpression' || up.type === 'ParenthesizedExpression')) {
    if (/CSSProperties|VoidCSSVars|Style/.test(typeText(up.typeAnnotation))) return null;
    up = up.parent;
  }
  if (!up) return undefined;
  if (up.type === 'JSXExpressionContainer' && up.parent?.type === 'JSXAttribute') {
    const a = up.parent;
    return a.name.type === 'JSXIdentifier' && STYLE_ATTR.test(a.name.name) ? a.parent : undefined;
  }
  if (up.type === 'VariableDeclarator' && up.id.type === 'Identifier') return STYLE_NAME.test(up.id.name) ? null : undefined;
  if (up.type === 'CallExpression' || up.type === 'TaggedTemplateExpression') {
    const callee = up.callee ?? up.tag;
    const name = callee.type === 'Identifier' ? callee.name : callee.type === 'MemberExpression' ? (callee.object.name ?? '') : '';
    return STYLE_CALL.test(name) ? null : undefined;
  }
  return undefined;
}
function typeText(t: Node | undefined): string {
  if (!t) return '';
  if (t.type === 'TSTypeReference') return t.typeName.name ?? t.typeName.right?.name ?? '';
  return '';
}

const FUNCTION = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/;
export const isFunction = (n: Node): boolean => FUNCTION.test(n.type);

/** JSX elements above `node`, nearest first, stopping at the enclosing function. */
export function* jsxAncestors(node: Node): Generator<Node> {
  for (let n = node.parent; n && !isFunction(n); n = n.parent) if (n.type === 'JSXElement') yield n;
}

/** Visit every node below `root` (skipping `parent` links). Return false from `fn` to skip a subtree. */
export function walk(root: Node, fn: (n: Node) => boolean | void): void {
  if (fn(root) === false) return;
  for (const k in root) {
    if (k === 'parent') continue;
    const v = root[k];
    if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') walk(c, fn); }
    else if (v && typeof v === 'object' && typeof v.type === 'string') walk(v, fn);
  }
}

/** Visible static text of a JSX element's children, and whether anything non-static (other than icons) is inside. */
export function childText(el: Node): { text: string; dynamic: boolean; icons: number } {
  let text = '', dynamic = false, icons = 0;
  for (const c of el.children as Node[]) {
    if (c.type === 'JSXText') text += c.value;
    else if (c.type === 'JSXExpressionContainer') {
      if (c.expression.type === 'JSXEmptyExpression') continue;
      const v = staticExpr(c.expression);
      if (typeof v === 'string' || typeof v === 'number') text += v; else dynamic = true;
    } else if (c.type === 'JSXElement') {
      const n = jsxName(c.openingElement.name);
      if (/Icon$/.test(n) || n === 'svg') icons++;
      else dynamic = true;
    } else dynamic = true;
  }
  return { text: text.replace(/\s+/g, ' ').trim(), dynamic, icons };
}
