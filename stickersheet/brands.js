// Void DS — first-party brands (Signal, Neon, Editorial).
// Shared by palette.html and stickersheet.html. No build step: edit BRANDS, reload.
// Load this as a classic <script> in <head>, AFTER void.css: it injects the brand
// CSS synchronously into @layer void.themes, so there is no flash of unbranded UI.
// Ramps are generated in OKLCH from a hue + peak chroma; roles reference ramp
// steps ("azure.600") or raw CSS colors. Light and dark are emitted as
// light-dark() pairs, exactly as @void-ds/tokens will emit them (SPEC §5.5).

// ── Ramp model v2 (2026-11-30; research: docs/research/ui-kit-polish.md §Palette) ──
// Fitted to Tailwind v4's OKLCH palette. Each hue ramp is generated from a brand's
// [hue, peak chroma] plus shared per-family traits:
//   - a base lightness curve (Tailwind's red/blue average),
//   - a chroma curve that keeps tints nearly grey (50 ≈ 6% of peak) and peaks at 600,
//   - a lightness lift for yellow/green families, so amber-500 is golden, not mustard
//     (Tailwind: amber-500 L .77 vs blue-500 L .62),
//   - hue drift from the light to the dark end (amber warms toward orange, azure cools
//     toward indigo, red deepens), as natural pigments do,
//   - gamut mapping: chroma is reduced until the colour fits sRGB, so swatches, hex
//     values and contrast maths agree on every display (P3 is a Phase 1 option).
// [step, lightness, chroma-ratio, lift-weight]
const HUE_STEPS = [
  ['50', 0.971, 0.06, 0.1], ['100', 0.936, 0.14, 0.25], ['200', 0.885, 0.27, 0.35],
  ['300', 0.808, 0.47, 0.55], ['400', 0.712, 0.78, 0.9], ['500', 0.645, 0.96, 1],
  ['600', 0.578, 1, 0.8], ['700', 0.508, 0.88, 0.5], ['800', 0.446, 0.73, 0.3],
  ['900', 0.396, 0.58, 0.2], ['950', 0.27, 0.38, 0.1],
];
// lift: added to L at full weight; drift: total hue rotation (deg) from step 50 to 950.
const HUE_TRAITS = {
  amber: { lift: 0.12, drift: -36 }, orange: { lift: 0.06, drift: -16 }, green: { lift: 0.07, drift: -4 },
  sky: { lift: 0.04, drift: 8 }, azure: { lift: -0.015, drift: 10 }, violet: { lift: -0.03, drift: 0 },
  rose: { lift: 0, drift: 6 }, red: { lift: -0.01, drift: -6 },
};
const NEUTRAL_STEPS = [
  ['0', 1], ['50', 0.985], ['100', 0.965], ['200', 0.925], ['300', 0.87], ['400', 0.71],
  ['500', 0.58], ['600', 0.46], ['700', 0.36], ['800', 0.27], ['900', 0.215], ['950', 0.175], ['1000', 0.135],
];

const BRANDS = [
  {
    id: 'signal', letter: 'S', name: 'Void Signal', isDefault: true,
    tagline: 'Void Neon rebuilt: cool ink neutrals, tuned OKLCH hues, rose hover kept, every text pair AA.',
    source: 'synthesis: Neon’s identity + Editorial’s OKLCH/light-dark() architecture',
    changes: [
      'Palette v2 · ramps refit to Tailwind v4 OKLCH: per-family lightness lift (amber/green brighter mid-ramp), hue drift light→dark, near-grey tints, sRGB gamut-mapped',
      'Palette v2 · danger → new crimson ramp (17°, no warm drift; solid 600 light / 500 dark), was orange; info → new sky ramp (was azure, identical to the accent)',
      'Palette v2 · Chakra-style tone slots for accent + every status: wash · muted · border · base · hover · fg · on; dark tone text 200 → 300, washes 18% → 22%',
      'Palette v2 · dark accent azure-500 → azure-400 (the refit 500 is deeper; keeps soft-button labels AA)',
    ],
    fonts: { display: "'Fira Sans', sans-serif", body: "'Fira Sans', sans-serif", ui: "'Fira Sans', sans-serif", mono: "'JetBrains Mono', monospace" },
    radius: { sm: '4px', md: '6px', lg: '8px' },
    personality: {
      'hover-lift': '-1px',
      'shadow-hover': '0 4px 10px -3px light-dark(oklch(0 0 0 / 0.25), oklch(0 0 0 / 0.6))',
      'heading-rule': 'none',
      'heading-tracking': '-0.01em',
      'heading-weight': '700',
    },
    neutrals: { ink: { h: 265, c: 0.012, L: { '1000': 0.13, '950': 0.165, '900': 0.2, '800': 0.25, '700': 0.31, '300': 0.8, '400': 0.66, '500': 0.54 } } },
    hues: { azure: [262, 0.19], rose: [5, 0.23], violet: [293, 0.22], amber: [80, 0.16], orange: [42, 0.19], green: [160, 0.14], red: [17, 0.22], sky: [232, 0.14] },
    white: 'ink.0', black: 'ink.1000',
    status: { info: 'sky', success: 'green', warning: 'amber', danger: 'red' },
    roles: {
      light: {
        'surface-0': 'ink.0', 'surface-1': 'ink.50', 'surface-2': 'ink.100', 'surface-3': 'ink.200',
        'text-strong': 'ink.1000', text: 'ink.900', 'text-muted': 'ink.600', 'text-subtle': 'ink.500',
        'border-subtle': 'ink.200', border: 'ink.300', 'border-strong': 'ink.500',
        accent: 'azure.700', 'accent-hover': 'rose.700', 'accent-fg': 'ink.0',
        secondary: 'violet.700', 'secondary-hover': 'rose.700', 'secondary-fg': 'ink.0',
        'code-fg': 'violet.700', focus: 'azure.600', 'danger-hover': 'rose.700',
      },
      dark: {
        'surface-0': 'ink.1000', 'surface-1': 'ink.950', 'surface-2': 'ink.900', 'surface-3': 'ink.800',
        'text-strong': 'ink.0', text: 'ink.100', 'text-muted': 'ink.300', 'text-subtle': 'ink.400',
        'border-subtle': 'ink.800', border: 'ink.700', 'border-strong': 'ink.500',
        accent: 'azure.400', 'accent-hover': 'rose.500', 'accent-fg': 'ink.1000',
        secondary: 'violet.400', 'secondary-hover': 'rose.500', 'secondary-fg': 'ink.1000',
        'code-fg': 'amber.300', focus: 'azure.400', 'danger-hover': 'rose.500',
      },
    },
  },
  {
    id: 'neon', letter: 'N', name: 'Void Neon',
    tagline: 'Jet black, five neon accents, and every hover pivots to rose, with lift and glow.',
    source: 'arcturus DESIGN.md + packages/void-tokens (adjusted for AA; light mode derived)',
    changes: [
      'Light · subtle text gray-500 → oklch(0.54 0 0) (4.29 → 5.1:1)',
      'Light · accent / link / focus azure-600 → azure-700 (4.26 → 5.7:1)',
      'Dark · primary button label white → black on azure / rose (3.17 → 7.0:1). Bright neon stays bright; the label flips instead.',
      'Palette v2 · ramps refit to Tailwind v4 OKLCH: per-family lightness lift (amber/green brighter mid-ramp), hue drift light→dark, near-grey tints, sRGB gamut-mapped',
      'Palette v2 · danger → new crimson ramp (17°, no warm drift; solid 600 light / 500 dark), was orange; info → new sky ramp (was azure, identical to the accent)',
      'Palette v2 · Chakra-style tone slots for accent + every status: wash · muted · border · base · hover · fg · on; dark tone text 200 → 300, washes 18% → 22%',
    ],
    fonts: { display: "'Fira Sans', sans-serif", body: "'Fira Sans', sans-serif", ui: "'Fira Sans', sans-serif", mono: "'JetBrains Mono', monospace" },
    radius: { sm: '4px', md: '6px', lg: '8px' },
    personality: {
      'hover-lift': '-1px',
      'shadow-hover': '0 0 18px color-mix(in oklab, var(--void-sys-color-accent-hover) 45%, transparent)',
      'heading-rule': '2px solid var(--void-sys-color-accent)',
      'heading-tracking': '0',
      'heading-weight': '700',
    },
    neutrals: { gray: { h: 0, c: 0, L: { '1000': 0, '950': 0.145, '900': 0.17, '800': 0.22, '700': 0.28, '600': 0.34 } } },
    hues: { azure: [262, 0.2], rose: [5, 0.25], violet: [293, 0.24], amber: [85, 0.17], orange: [40, 0.2], green: [163, 0.15], red: [17, 0.24], sky: [228, 0.16] },
    white: 'gray.0', black: 'gray.1000',
    status: { info: 'sky', success: 'green', warning: 'amber', danger: 'red' },
    roles: {
      light: {
        'surface-0': 'gray.0', 'surface-1': 'gray.50', 'surface-2': 'gray.100', 'surface-3': 'gray.200',
        'text-strong': 'gray.1000', text: 'gray.900', 'text-muted': 'gray.600', 'text-subtle': 'oklch(0.54 0 0)',
        'border-subtle': 'gray.200', border: 'gray.300', 'border-strong': 'gray.500',
        accent: 'azure.700', 'accent-hover': 'rose.600', 'accent-fg': 'gray.0',
        secondary: 'violet.600', 'secondary-hover': 'rose.600', 'secondary-fg': 'gray.0',
        'code-fg': 'violet.700', focus: 'azure.700', 'danger-hover': 'rose.600',
      },
      dark: {
        'surface-0': 'gray.1000', 'surface-1': 'gray.950', 'surface-2': 'gray.800', 'surface-3': 'gray.700',
        'text-strong': 'gray.0', text: 'gray.100', 'text-muted': 'gray.400', 'text-subtle': 'gray.500',
        'border-subtle': 'gray.700', border: 'gray.600', 'border-strong': 'gray.500',
        accent: 'azure.500', 'accent-hover': 'rose.500', 'accent-fg': 'gray.1000',
        secondary: 'violet.600', 'secondary-hover': 'rose.500', 'secondary-fg': 'gray.0',
        'code-fg': 'amber.300', focus: 'azure.500', 'danger-hover': 'rose.500',
      },
    },
  },
  {
    id: 'editorial', letter: 'E', name: 'Void Editorial',
    tagline: 'The Void palette with serif reading type: a soft-ink dark, one azure accent, roomy prose and quiet hovers.',
    source: 'arcturus apps/web/public/css/v2/redesign.css ("UI Refactor V3"), reconciled 2026-11-25 onto Signal’s ink + azure ramps and the shared Fira UI / JetBrains code fonts',
    changes: [
      'Type · headings and reading text stay serif (Source Serif 4, one family, optical sizes); Fraunces dropped. UI chrome (buttons, inputs, labels, menus) uses Fira Sans and code uses JetBrains Mono, shared with Signal and Neon',
      'Palette · warm paper + cool ink neutrals → Signal’s ink ramp; one-off blue → shared azure ramp; status hues shared with Signal',
      'Reading · prose tokens: 19px body, 1.75 leading, 66ch measure, 1.25em paragraph rhythm (Signal / Neon: 16px, 1.65, 72ch)',
      'Dark · canvas is ink-950, a softer dark than Signal’s ink-1000, for long-form reading',
      'Hovers stay in hue (azure-700 → 800) with no lift or shadow; no rose pivot',
      'Palette v2 · ramps refit to Tailwind v4 OKLCH: per-family lightness lift (amber/green brighter mid-ramp), hue drift light→dark, near-grey tints, sRGB gamut-mapped',
      'Palette v2 · danger → new crimson ramp (17°, no warm drift; solid 600 light / 500 dark), was orange; info → new sky ramp (was azure, identical to the accent)',
      'Palette v2 · Chakra-style tone slots for accent + every status: wash · muted · border · base · hover · fg · on; dark tone text 200 → 300, washes 18% → 22%',
    ],
    fonts: { display: "'Source Serif 4', Georgia, serif", body: "'Source Serif 4', Georgia, serif", ui: "'Fira Sans', sans-serif", mono: "'JetBrains Mono', monospace" },
    radius: { sm: '3px', md: '5px', lg: '8px' },
    personality: {
      'hover-lift': '0px',
      'shadow-hover': '0 0 0 0 transparent',
      'heading-rule': 'none',
      'heading-tracking': '-0.012em',
      'heading-weight': '600',
    },
    prose: { size: '1.1875rem', leading: '1.75', measure: '66ch', flow: '1.25em' },
    neutrals: { ink: { h: 265, c: 0.012, L: { '1000': 0.13, '950': 0.165, '900': 0.2, '800': 0.25, '700': 0.31, '300': 0.8, '400': 0.66, '500': 0.54 } } },
    hues: { azure: [262, 0.19], rose: [5, 0.23], violet: [293, 0.22], amber: [80, 0.16], orange: [42, 0.19], green: [160, 0.14], red: [17, 0.22], sky: [232, 0.14] },
    white: 'ink.0', black: 'ink.1000',
    status: { info: 'sky', success: 'green', warning: 'amber', danger: 'red' },
    roles: {
      light: {
        'surface-0': 'ink.0', 'surface-1': 'ink.50', 'surface-2': 'ink.100', 'surface-3': 'ink.200',
        'text-strong': 'ink.1000', text: 'ink.900', 'text-muted': 'ink.600', 'text-subtle': 'ink.500',
        'border-subtle': 'ink.200', border: 'ink.300', 'border-strong': 'ink.500',
        accent: 'azure.700', 'accent-hover': 'azure.800', 'accent-fg': 'ink.0',
        secondary: 'ink.800', 'secondary-hover': 'ink.950', 'secondary-fg': 'ink.0',
        'code-fg': 'violet.700', focus: 'azure.600',
      },
      dark: {
        'surface-0': 'ink.950', 'surface-1': 'ink.900', 'surface-2': 'ink.800', 'surface-3': 'ink.700',
        'text-strong': 'ink.0', text: 'ink.100', 'text-muted': 'ink.300', 'text-subtle': 'ink.400',
        'border-subtle': 'ink.800', border: 'ink.700', 'border-strong': 'ink.500',
        accent: 'azure.400', 'accent-hover': 'azure.300', 'accent-fg': 'ink.1000',
        secondary: 'ink.200', 'secondary-hover': 'ink.100', 'secondary-fg': 'ink.1000',
        'code-fg': 'amber.300', focus: 'azure.400',
      },
    },
  },
];

const STATUS = ['info', 'success', 'warning', 'danger'];

// ── OKLCH → sRGB gamut mapping ───────────────────────────────────────────────
function oklchToLinearSrgb(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inSrgb = (L, C, H) => oklchToLinearSrgb(L, C, H).every((v) => v >= -0.0005 && v <= 1.0005);
/** Largest chroma ≤ C that fits sRGB at this L and H (bisection). */
function fitChroma(L, C, H) {
  if (inSrgb(L, C, H)) return C;
  let lo = 0, hi = C;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (inSrgb(L, mid, H)) lo = mid; else hi = mid; }
  return lo;
}
/** One hue family → [[step, L, C, H], …] using HUE_STEPS + HUE_TRAITS. */
function hueRamp(fam, h, c) {
  const { lift = 0, drift = 0 } = HUE_TRAITS[fam] ?? {};
  return HUE_STEPS.map(([step, l, k, w], i) => {
    const L = Math.min(0.985, l + lift * w);
    const H = (h + drift * (i / (HUE_STEPS.length - 1) - 0.5) + 360) % 360;
    return [step, L, fitChroma(L, c * k, H), H];
  });
}
// Reading tokens (--void-sys-prose-*). Brands may override any key.
const PROSE_DEFAULT = { size: '1rem', leading: '1.65', measure: '72ch', flow: '1em' };
// ── CSS generation ───────────────────────────────────────────────────────────
const fmt = (n) => +n.toFixed(4);
const ref = (token) => {
  const m = /^([a-z]+)\.(\d+)$/.exec(token);
  return m ? `var(--void-ref-color-${m[1]}-${m[2]})` : token;
};
const mix = (a, pct, b) => `color-mix(in oklab, ${a} ${pct}%, ${b})`;

function themeCss(t) {
  const out = [];
  for (const [fam, { h, c, L = {} }] of Object.entries(t.neutrals)) {
    for (const [step, l] of NEUTRAL_STEPS) {
      const ll = L[step] ?? l;
      out.push(`--void-ref-color-${fam}-${step}: oklch(${fmt(ll)} ${fmt(ll > 0.97 || ll < 0.05 ? c * 0.4 : c)} ${h});`);
    }
  }
  for (const [fam, [h, c]] of Object.entries(t.hues)) {
    for (const [step, L, C, H] of hueRamp(fam, h, c)) out.push(`--void-ref-color-${fam}-${step}: oklch(${fmt(L)} ${fmt(C)} ${fmt(H)});`);
  }

  const L = {}, D = {};
  for (const [k, v] of Object.entries(t.roles.light)) L[k] = ref(v);
  for (const [k, v] of Object.entries(t.roles.dark)) D[k] = ref(v);
  L['accent-wash'] = mix(L.accent, 12, L['surface-0']);
  D['accent-wash'] = mix(D.accent, 22, D['surface-0']);
  L['accent-ring'] = mix(L.accent, 40, 'transparent');
  D['accent-ring'] = mix(D.accent, 45, 'transparent');
  L['accent-muted'] = mix(L.accent, 20, L['surface-0']);
  D['accent-muted'] = mix(D.accent, 28, D['surface-0']);
  // Derived component-layer roles (UI-kit polish, SPEC §5.5.2). Alpha values are
  // mixed from the brand's own text-strong, so they read on any surface and
  // never introduce a new hue. Declared per brand (not :root) so nested
  // brands resolve their own text-strong.
  const alpha = (pctL, pctD) => [mix(L['text-strong'], pctL, 'transparent'), mix(D['text-strong'], pctD, 'transparent')];
  [L['hairline'], D['hairline']] = alpha(10, 10);          // card/menu rings, dividers
  [L['hairline-strong'], D['hairline-strong']] = alpha(18, 16); // control borders on hover, raised-button edge
  [L['fill-hover'], D['fill-hover']] = alpha(5, 6);         // ghost/menu-item hover
  [L['fill-active'], D['fill-active']] = alpha(9, 10);      // pressed, tracks
  L['surface-raised'] = L['surface-0']; D['surface-raised'] = D['surface-1'];   // cards
  L['surface-overlay'] = L['surface-0']; D['surface-overlay'] = D['surface-2']; // menus, popovers, dialogs
  L['field'] = L['surface-0']; D['field'] = mix(D['text-strong'], 4, 'transparent'); // input backgrounds
  L['surface-selected'] = L['surface-0']; D['surface-selected'] = D['surface-3']; // active segment / enclosed tab
  // Tone slots (Chakra colorPalette model): base · fg · wash (subtle) · muted ·
  // border · hover (solid hover) · on (contrast). Light solids sit at 700 with
  // white labels; dark solids at 400 with ink labels. Warning is a light solid in
  // both modes (amber is too light for white text at any usable step).
  // Solid steps per status. Danger is a vivid crimson (600 light / 500 dark) so it
  // reads as fatal, not as a muted brick or a pastel coral.
  const SOLID = { info: [700, 800, 400, 300], success: [700, 800, 400, 300], warning: [400, 500, 400, 300], danger: [600, 700, 500, 400] };
  for (const s of STATUS) {
    const hue = t.status[s], warn = s === 'warning';
    const [lBase, lHover, dBase, dHover] = SOLID[s];
    L[s] = ref(`${hue}.${lBase}`);
    L[`${s}-hover`] = ref(`${hue}.${lHover}`);
    L[`${s}-fg`] = ref(`${hue}.800`);
    L[`${s}-wash`] = mix(ref(`${hue}.500`), 12, L['surface-0']);
    L[`${s}-muted`] = mix(ref(`${hue}.500`), 24, L['surface-0']);
    L[`${s}-border`] = ref(`${hue}.300`);
    L[`${s}-on`] = ref(warn ? t.black : t.white);
    D[s] = ref(`${hue}.${dBase}`);
    D[`${s}-hover`] = ref(`${hue}.${dHover}`);
    D[`${s}-fg`] = ref(`${hue}.300`);
    D[`${s}-wash`] = mix(ref(`${hue}.500`), 22, D['surface-0']);
    D[`${s}-muted`] = mix(ref(`${hue}.500`), 34, D['surface-0']);
    D[`${s}-border`] = ref(`${hue}.700`);
    D[`${s}-on`] = ref(t.black);
  }

  if (t.roles.light['danger-hover']) { L['danger-hover'] = ref(t.roles.light['danger-hover']); D['danger-hover'] = ref(t.roles.dark['danger-hover']); }
  for (const k of Object.keys(L)) out.push(`--void-sys-color-${k}: light-dark(${L[k]}, ${D[k]});`);
  for (const [k, v] of Object.entries(t.fonts)) out.push(`--void-sys-font-${k}: ${v};`);
  for (const [k, v] of Object.entries(t.radius)) out.push(`--void-sys-radius-${k}: ${v};`);
  out.push('--void-sys-radius-full: 9999px;');
  for (const [k, v] of Object.entries(t.personality)) out.push(`--void-sys-${k}: ${v};`);
  for (const [k, v] of Object.entries({ ...PROSE_DEFAULT, ...t.prose })) out.push(`--void-sys-prose-${k}: ${v};`);
  const sel = t.isDefault ? `:root, [data-void-brand="${t.id}"]` : `[data-void-brand="${t.id}"]`;
  return `${sel} {\n  ${out.join('\n  ')}\n}`;
}


// Inject immediately (synchronous, in <head>).
(function injectBrands() {
  const style = document.createElement('style');
  style.id = 'void-brands';
  style.textContent = `@layer void.themes {\n${BRANDS.map(themeCss).join('\n\n')}\n}`;
  document.head.append(style);
})();
