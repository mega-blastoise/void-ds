// The in-page half of void_preview: a function serialised into the page and
// run once per brand × mode. It maps every computed colour back to the sys
// token it came from and flags colours no token explains (theme fragility).
// Keep it self-contained: it runs in the browser, not in Node.

export interface ThemeFinding {
  brand: string;
  mode: string;
  /** Sys colour roles in use (by computed value; roles that share a value are one ` / `-joined key), with how many element properties use each. */
  tokens: Record<string, number>;
  /** Colours on author-styled elements that match no sys colour role in this theme. */
  untokened: { element: string; property: string; value: string }[];
  axe: { id: string; impact: string | null; help: string; nodes: string[] }[];
  /** Document height in CSS px (for the screenshot clip). */
  height: number;
}

/** Runs in the page. `roles` are the sys colour role names (`text-muted`, …). */
export function analyzeInPage(roles: string[], brand: string, mode: string): Promise<Omit<ThemeFinding, 'axe'>> {
  const root = document.documentElement;
  root.setAttribute('data-void-brand', brand);
  root.setAttribute('data-void-mode', mode);
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => {
    // Resolve each role to the colour the browser computes for it right now,
    // per theme scope: a ThemeScope subtree (data-void-brand / data-void-mode
    // on a descendant) has its own values, so probe inside it.
    const tables = new Map<Element, Map<string, string[]>>();
    const tableFor = (scope: Element) => {
      let byValue = tables.get(scope);
      if (byValue) return byValue;
      byValue = new Map();
      const probe = document.createElement('div');
      probe.style.display = 'none';
      (scope === root ? document.body : scope).append(probe);
      for (const role of roles) {
        probe.style.color = `var(--void-sys-color-${role})`;
        const v = getComputedStyle(probe).color;
        byValue.set(v, [...(byValue.get(v) ?? []), role]);
      }
      probe.remove();
      tables.set(scope, byValue);
      return byValue;
    };
    const scopeOf = (el: Element) => el.closest('[data-void-brand],[data-void-mode]') ?? root;

    const tokens: Record<string, number> = {};
    const untokened: { element: string; property: string; value: string }[] = [];
    const seen = new Set<string>();
    const describe = (el: Element) => {
      const cls = [...el.classList].slice(0, 2).map((c) => `.${c}`).join('');
      const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 24);
      return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls}${text ? ` "${text}"` : ''}`;
    };
    const transparent = (v: string) => v === 'rgba(0, 0, 0, 0)' || v === 'transparent' || /,\s*0\)$/.test(v);
    // Void's own components are token-driven by construction (their CSS reads only
    // public vars), so only author-styled elements can carry an untokened colour:
    // no void- class, or an inline style.
    const authored = (el: Element) => !(el instanceof SVGElement) && (![...el.classList].some((c) => c.startsWith('void-')) || (el as HTMLElement).style?.length > 0);
    for (const el of document.body.querySelectorAll('*')) {
      if (el.closest('script,style,[data-void-preview-ignore]')) continue;
      // Only what a person can see: skips Radix's hidden native <select>/<input>
      // (opacity 0 or clipped to 1px) and anything display/visibility-hidden.
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) continue;
      const cs = getComputedStyle(el);
      const byValue = tableFor(scopeOf(el));
      const props: [string, string][] = [['color', cs.color], ['background-color', cs.backgroundColor]];
      if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') props.push(['border-color', cs.borderTopColor]);
      for (const [prop, value] of props) {
        if (transparent(value)) continue;
        const match = byValue.get(value);
        // Several roles can share a value (white is surface-0 and accent-fg): count the group once.
        if (match) { const key = match.length > 3 ? `${match.slice(0, 3).join(' / ')} / …` : match.join(' / '); tokens[key] = (tokens[key] ?? 0) + 1; continue; }
        if (!authored(el)) continue;
        // Inherited text colour belongs to the ancestor that set it.
        if (prop === 'color' && el.parentElement && getComputedStyle(el.parentElement).color === value && !(el as HTMLElement).style?.color) continue;
        const key = `${describe(el)}|${prop}|${value}`;
        if (seen.has(key)) continue;
        seen.add(key);
        untokened.push({ element: describe(el), property: prop, value });
      }
    }
    // Screenshot height: the rendered content plus the body's padding, not the viewport.
    const content = document.getElementById('root') ?? document.body;
    const bottom = Math.max(content.getBoundingClientRect().bottom, ...[...document.body.children].map((c) => c.getBoundingClientRect().bottom));
    resolve({ brand, mode, tokens, untokened: untokened.slice(0, 40), height: Math.ceil(bottom + 16) });
  })));
}

/** Runs in the page after axe is injected: WCAG 2.x A/AA, colour contrast included (real layout). */
export function axeInPage(): Promise<ThemeFinding['axe']> {
  const axe = (globalThis as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string | null; help: string; nodes: { target: string[] }[] }[] }> } }).axe;
  return axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    rules: { region: { enabled: false } },
    resultTypes: ['violations'],
  }).then((r) => r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 5).map((n) => n.target.join(' ')) })));
}
