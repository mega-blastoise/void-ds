// Style Dictionary pipeline. One SD instance per brand: global ref + sys tokens
// merged with the brand file, expanded by the `void/expand-brand` preprocessor,
// then resolved by SD (DTCG aliases → values). Formats are rendered by
// render.ts from the resolved dictionary.

import StyleDictionary from 'style-dictionary';
import type { TransformedToken } from 'style-dictionary/types';
import { brandMeta, expandBrand, type BrandMeta, type Tree } from './expand.ts';
import { Renderer, type TokenLike } from './render.ts';

export interface LoadedBrand {
  meta: BrandMeta;
  description: string;
  /** Every resolved token (globals + brand). */
  all: TransformedToken[];
  /** Tokens defined by the brand (emitted inside the brand's selector). */
  brand: TransformedToken[];
  /** Global tokens (emitted on :root). */
  globals: TransformedToken[];
  renderer: Renderer;
}

const stripRoot = (t: Tree): Tree => {
  const { $description, $extensions, $schema, ...rest } = t as Record<string, unknown>;
  return rest as Tree;
};

function paths(tree: Tree, prefix: string[] = [], out = new Set<string>()): Set<string> {
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith('$') || !v || typeof v !== 'object') continue;
    if ('$value' in (v as object)) out.add([...prefix, k].join('.'));
    else paths(v as Tree, [...prefix, k], out);
  }
  return out;
}

export async function readJson(path: string): Promise<Tree> {
  return JSON.parse(await Bun.file(path).text()) as Tree;
}

export async function loadBrand(brandFile: Tree, globals: Tree[]): Promise<LoadedBrand> {
  const meta = brandMeta(brandFile);
  const brandTree = stripRoot(structuredClone(brandFile));
  const tokens: Tree = {};
  for (const g of globals) mergeInto(tokens, stripRoot(structuredClone(g)));
  mergeInto(tokens, brandTree);

  let brandPaths = new Set<string>();
  const sd = new StyleDictionary({
    tokens: tokens as never,
    usesDtcg: true,
    log: { verbosity: 'silent', warnings: 'disabled' },
    preprocessors: ['void/expand-brand'],
    hooks: {
      preprocessors: {
        'void/expand-brand': (dictionary) => {
          const expanded = { ref: (dictionary as Tree).ref, sys: (dictionary as Tree).sys } as Tree;
          // expand only the brand subtree, then record which paths belong to the brand
          const brandOnly = stripRoot(structuredClone(brandTree));
          expandBrand(brandOnly, meta);
          brandPaths = paths(brandOnly);
          mergeInto(expanded, brandOnly);
          return expanded as never;
        },
      },
    },
    platforms: { void: { transforms: [] } },
  });
  await sd.hasInitialized;
  const { allTokens } = await sd.getPlatformTokens('void');
  const brand = allTokens.filter((t) => brandPaths.has(t.path.join('.')));
  const globalsOut = allTokens.filter((t) => !brandPaths.has(t.path.join('.')));
  return {
    meta,
    description: String((brandFile as Record<string, unknown>).$description ?? ''),
    all: allTokens,
    brand: orderBrand(brand),
    globals: globalsOut,
    renderer: new Renderer(allTokens as unknown as TokenLike[]),
  };
}

/** Ref ramps first, then sys colour roles, then the rest (stable, readable CSS). */
function orderBrand(tokens: TransformedToken[]): TransformedToken[] {
  const rank = (t: TransformedToken) => (t.path[0] === 'ref' ? 0 : t.path[1] === 'color' ? 1 : 2);
  return [...tokens].sort((a, b) => rank(a) - rank(b));
}

function mergeInto(target: Tree, src: Tree): Tree {
  for (const [k, v] of Object.entries(src)) {
    const cur = target[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && !('$value' in v) && cur && typeof cur === 'object' && !('$value' in (cur as object))) {
      mergeInto(cur as Tree, v as Tree);
    } else {
      target[k] = v;
    }
  }
  return target;
}

/** `lookup` for the colour evaluator: custom-property name → declaration value. */
export function lookupFor(b: LoadedBrand): (name: string) => string | undefined {
  const map = new Map<string, string>();
  for (const t of b.all as unknown as TokenLike[]) map.set(`--void-${t.path.join('-')}`, b.renderer.declaration(t));
  return (name) => map.get(name);
}
