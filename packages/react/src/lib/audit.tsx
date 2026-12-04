'use client';
// <VoidAudit /> (SPEC-AGENTIC §5.4): dev-only runtime checks for what static
// analysis can't see, logged once per element with the rule ID:
//
//   NO_RAW_COLOR        an inline style with a colour literal (from any source, including spreads)
//   PRIMARY_ONCE        more than one solid Button in one landmark (main, dialog, form, …)
//   ICON_BUTTON_LABEL   a button with no accessible name
//   DIALOG_HAS_TITLE    an open dialog with no accessible name
//
// Render it once near the root: `{import.meta.env.DEV && <VoidAudit />}`, or just
// `<VoidAudit />`: it does nothing when NODE_ENV is "production".
import { useEffect, useRef } from 'react';

export interface AuditFinding { rule: string; message: string; element: Element }

const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;
const REGION = 'main, [role="main"], dialog, [role="dialog"], [role="alertdialog"], form, header, footer, aside, nav, body';
const hidden = (el: Element) => !!el.closest('[hidden], [aria-hidden="true"], [inert]');
const named = (el: Element) =>
  !!(el.getAttribute('aria-label')?.trim() || el.getAttribute('title')?.trim() || labelledBy(el) || el.textContent?.trim());
const labelledBy = (el: Element) =>
  (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean).some((id) => el.ownerDocument.getElementById(id)?.textContent?.trim());

/** Run every audit over `root` (default: the document). Pure: it reports, never logs or mutates. */
export function auditDocument(root: ParentNode = document): AuditFinding[] {
  const out: AuditFinding[] = [];
  for (const el of root.querySelectorAll('[style]')) {
    const style = (el.getAttribute('style') ?? '').replace(/--[\w-]+/g, '');
    const m = COLOR.exec(style);
    if (m) out.push({ rule: 'NO_RAW_COLOR', message: `inline style sets a colour literal (${m[0]}…); use a --void-sys-color-* role`, element: el });
  }
  const solids = new Map<Element, Element[]>();
  for (const el of root.querySelectorAll('.void-button:not([data-variant]):not([data-icon-only])')) {
    if (hidden(el)) continue;
    const region = el.parentElement?.closest(REGION) ?? el.ownerDocument.body;
    solids.set(region, [...(solids.get(region) ?? []), el]);
  }
  for (const [region, els] of solids) for (const el of els.slice(1))
    out.push({ rule: 'PRIMARY_ONCE', message: `${els.length} solid buttons in one <${region.tagName.toLowerCase()}>; keep one primary, make the rest variant="secondary"`, element: el });
  for (const el of root.querySelectorAll('button, [role="button"]'))
    if (!hidden(el) && !named(el)) out.push({ rule: 'ICON_BUTTON_LABEL', message: 'button has no accessible name; use <IconButton aria-label="…">', element: el });
  for (const el of root.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open]'))
    if (!el.getAttribute('aria-label')?.trim() && !labelledBy(el)) out.push({ rule: 'DIALOG_HAS_TITLE', message: 'dialog has no accessible name; add a DialogTitle (VisuallyHidden if needed)', element: el });
  return out;
}

// Bundlers replace process.env.NODE_ENV; without one it throws and we stay in dev mode.
declare const process: { env: Record<string, string | undefined> };
let production = false;
try { production = process.env.NODE_ENV === 'production'; } catch { /* no bundler define: treat as dev */ }

export interface VoidAuditProps {
  /** Defaults to on outside production builds. */
  enabled?: boolean;
  /** Receives findings instead of console.warn (tests, overlays). */
  onFinding?: (f: AuditFinding) => void;
}

/** Dev-only runtime audit. Renders nothing; re-runs (debounced) as the DOM changes. */
export function VoidAudit({ enabled = !production, onFinding }: VoidAuditProps): null {
  const sink = useRef(onFinding);
  sink.current = onFinding;
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;
    const seen = new WeakMap<Element, Set<string>>();
    const report = (f: AuditFinding) => (sink.current ? sink.current(f) : console.warn(`[void-audit] ${f.rule}: ${f.message}`, f.element));
    const run = () => {
      for (const f of auditDocument()) {
        const rules = seen.get(f.element) ?? new Set<string>();
        if (rules.has(f.rule)) continue;
        rules.add(f.rule);
        seen.set(f.element, rules);
        report(f);
      }
    };
    run();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(run, 250); });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'data-variant', 'aria-label', 'role', 'open'] });
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, [enabled]);
  return null;
}
