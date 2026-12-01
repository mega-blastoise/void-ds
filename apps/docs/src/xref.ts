// Cross-reference index for the docs build: component → the page/anchor that
// documents it (from ```api fences), pattern → page, rule → anchor.
import type { Site } from './content';
import { slugify } from './content';

const components = new Map<string, string>();
const patterns = new Map<string, string>();

export function indexSite(site: Site) {
  components.clear(); patterns.clear();
  for (const p of site.pages) {
    for (const m of p.body.matchAll(/```api\n([\s\S]*?)```/g)) {
      for (const name of m[1]!.trim().split(/\s+/)) if (!components.has(name)) components.set(name, `${p.url}#api-${slugify(name)}`);
    }
    if (p.pattern) patterns.set(p.pattern.id, p.url);
  }
}

export const componentHref = (name: string) => components.get(name);
export const patternHref = (id: string) => patterns.get(id);
export const ruleHref = (id: string) => `/get-started/rules/#rule-${id.toLowerCase()}`;
/** A component name or pattern id, whichever it is. */
export const refHref = (ref: string) => components.get(ref) ?? patterns.get(ref);
