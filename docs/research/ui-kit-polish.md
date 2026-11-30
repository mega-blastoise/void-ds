# UI-kit polish research (2026-11-30)

**Why:** the requester wasn't happy with the first-pass atomic components. They asked
for the palette, theming, fonts and foundations to stay, with a layer of professional
polish on top, informed by mature kits. This note records what was taken from each kit
and where it landed in `stickersheet/void.css`. It feeds SPEC §5.5.2 and §6.4.

## Sources

- **Chakra UI v3**: theme recipes read directly from source,
  `chakra-ui/chakra-ui` → `packages/react/src/theme/`
  (`recipes/{button,badge,input,checkmark,radiomark,kbd,menu,switch,tabs,card,dialog,toast,alert,avatar,tooltip}.ts`,
  `semantic-tokens/shadows.ts`, `layer-styles.ts`).
- **Tailwind Plus**: Application UI blocks and the **Catalyst** kit. This is a paid
  kit; its patterns are summarised from its published component styles and docs, and
  no source is vendored.
- Cross-checked against Radix Themes and shadcn/ui conventions where they agree.

## What every mature kit converges on

| Pattern | Tailwind / Catalyst | Chakra v3 | Void DS decision |
|---|---|---|---|
| Default control height | 36px (`py-1.5 text-sm/6`) | `md` button = h-10, `sm` = h-9 | `--void-sys-size-control-md: 2.25rem`; xs 28 · sm 32 · lg 40 · xl 44 |
| Borders | Alpha borders (`zinc-950/10`, dark `white/10`), stronger on hover (`/20`) | `border`, `border.emphasized` semantic tokens | Derived roles `hairline` (10%) and `hairline-strong` (16–18%), mixed from each brand's `text-strong` |
| Hover fills | `zinc-950/5` overlay | `bg.muted`, `colorPalette.subtle` | `fill-hover` 5–6%, `fill-active` 9–10% |
| Elevation | `shadow-sm` + `ring-1 ring-black/5` on cards and menus | Two-layer shadows, dark mode adds an inset 1px highlight | `--void-sys-shadow-{xs…xl}` (Tailwind values, `light-dark()` alphas); hairline ring + shadow on raised surfaces |
| Dark surfaces | Menus `zinc-800`, dialogs `zinc-900` on `zinc-950` page | `bg.panel` | `surface-raised` (cards), `surface-overlay` (menus, popovers, dialogs), `surface-selected` (active segment): lighter than the page in dark mode |
| Solid button | 1px edge a step darker than the fill, `before:` shadow-sm, `after:` `inset 0 1px white/15%`, hover overlay | `solid` = palette solid, hover `/90` | Same recipe: edge = fill mixed 80% with black, `--void-sys-shadow-inset-highlight` |
| Secondary button | White, `ring-1 ring-inset ring-gray-300`, shadow-sm | `outline` / `surface` variants | `data-variant="secondary"` = raised neutral outline |
| Variants | solid / outline / plain | solid / subtle / surface / outline / ghost / plain | solid · soft · outline · ghost · plain (+ secondary, danger aliases) |
| Colour per component | `color` prop | `colorPalette` | `data-tone`: accent · neutral · info · success · warning · danger, via `--void-tone-*` (now with `muted`, `solid-hover`) |
| Icons in buttons | `--btn-icon` one step quieter (zinc-500 → 700 on hover), `-mx-0.5` | `_icon` sizes per button size | `--void-button-icon(-hover)`; icon size follows button size; −2px optical inset |
| Badge | `rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ring-{c}-600/20`, sentence case; "with dot" | solid / subtle / outline / surface / plain | Default `surface` (inset ring ~26%), plus soft / solid / outline / dot; **no uppercase** |
| Inputs | Field bg, alpha border, shadow-sm, focus ring 2px accent; disabled = dimmed fill, **not** opacity | outline / subtle / flushed | Alpha border + xs shadow; focus = accent border + 3px soft ring; invalid ring only on focus; disabled dims fill + text |
| Field anatomy | Label → **description** → control → error (Catalyst) | Field: label, helperText, errorText | `.void-field__description` between label and control; `__corner` hint |
| Input addons | Leading icon, inline `⌘K`, `https://` addon | InputGroup + InputAddon | `.void-input-group` with `__slot[data-side]`, `__addon` |
| Select | `ChevronUpDown` icon, check on the right in accent | indicator slot | Selector icon; accent check at the end |
| Menus | `rounded-xl p-1 ring-1 shadow-lg`, items `rounded-lg` | `subtle` highlight `bg.emphasized/60`, command text `xs` widest tracking | Overlay recipe; item radius = outer − padding; **neutral** highlight; shortcuts tracked UI text, not mono |
| Checkbox / radio | 16px, rounded-[5px], shadow-sm, checked = colour + darker border + inset highlight; radio white dot | `checkmark` / `radiomark` recipes | Same; 16px, white 6px radio dot |
| Choice cards | Radio cards with ring-2 accent when checked | `checkbox-card`, `radio-card` | `.void-choice[data-variant="card"]` |
| Switch | `h-5 w-8 p-[3px]`, white thumb with shadow + ring, track `zinc-200`, ring inset | `solid` variant: thumb `scale .8`, `shadow sm` | 20×36 md, 3px inset, white thumb, alpha track + hairline |
| Dialog | `rounded-2xl p-8 ring-1 shadow-lg`; tinted icon circle; muted footer bar; backdrop `zinc-950/25` | header / body / footer slots, `shadow lg` | `radius-lg × 1.5`, xl shadow, `__icon` tone circle, `__footer[data-variant=bar]`, blurred scrim |
| Toast | White card, ring, shadow-lg; tone only in the icon; text-button actions | `boxShadow xl`, solid-tone variants for status | Overlay card; tone in icon only; plain-button actions; `inverted` variant |
| Alert | `rounded-md bg-{c}-50 p-4`, icon `-400`, title `-800 font-medium`, actions `bg-{c}-100`; accent-border variant | subtle / surface / outline / solid | soft / surface / outline / bar; actions one step deeper than the wash |
| Tabs | Underline tabs: `border-b-2 px-1 py-4`, ~32px gaps, count badges; pills; segmented | line / subtle / enclosed / outline / plain | line (24px rhythm, counts, icons) · pills · enclosed (= Segmented) |
| Pagination | "Card footer" (summary + joined group, current = solid accent), "simple", "centered numbers with top border" | n/a | All three, plus a loose ghost row |
| Avatar | `outline -outline-offset-1 outline-black/10` on images, ring-2 white in groups | subtle / solid / outline; group items get a 2px `bg` border | Inner hairline outline; neutral fallback; xs–xl; quarter-size overlap |
| Kbd | Sans, xs, border + bottom shadow | `raised` = 1px border + 2px bottom | UI font, xs, raised surface, hairline-strong border + 1px bottom shadow |
| Motion | `transition` 150ms, `ease-in-out` | `slide-fade-in`, `scale-fade-in` from `--transform-origin` | `void-pop-in` (scale .96 + fade) from Radix's `--radix-*-transform-origin`; dialog rise; all durations still zero under reduced motion |

## What Void DS deliberately does **not** copy

- **Accent menu highlight** (Catalyst's blue item). A neutral fill reads on all three
  brands, including Neon dark, where the accent wash was too faint.
- **Coloured toast stripes** and solid-tone toasts by default. The tone stays in the
  icon; `inverted` is the only filled toast.
- **Uppercase badges.** Sentence case, as both kits use.
- **A new colour.** Every polish token is a mix of an existing brand role. The palette,
  fonts and personality tokens are unchanged, except that Editorial's `shadow-hover` is
  now a no-op shadow instead of `none` so components can layer it.

## Palette (2026-11-30, second pass)

Sources: Tailwind v4 `packages/tailwindcss/theme.css` (OKLCH palette, read from source)
and Chakra v3 `semantic-tokens/colors.ts` (per-palette slots).

| Finding | Evidence | Change in `stickersheet/brands.js` |
|---|---|---|
| Hues do not share a lightness curve | Tailwind 500: amber L .769, green .723, sky .685, red .637, blue .623, violet .606 | `HUE_TRAITS.lift`: amber +.12, green +.07, orange +.06, sky +.04, azure −.015, violet −.03, weighted toward 400–600 |
| Hues drift as they darken | amber 95°→46°, orange 74°→36°, blue 255°→268°, red 17°→27° | `HUE_TRAITS.drift`: amber −36°, orange −16°, azure +10°, sky +8°, red +8°, rose +6° |
| Tints are nearly grey | 50 ≈ 5–6% of peak chroma; peak at 600 | Chroma curve 50 .06 → 600 1.0 → 950 .38 (was .22 at 50) |
| Base lightness curve | red/blue average: 50 .971 … 500 .645 … 950 .27 | `HUE_STEPS` refit |
| Wide-gamut values clip unpredictably | Tailwind v4 is P3 (violet-600 C .281) | Bisection gamut-map to sRGB per step; P3 output is a Phase 1 option |
| Each colour has named slots | Chakra: contrast · fg (700/300) · subtle (100/900) · muted (200/800) · emphasized · solid (600) · focusRing · border | Tone slots `{tone}`, `-hover`, `-fg`, `-wash`, `-muted`, `-border`, `-on` for accent + 4 statuses. Dark `-fg` moved to 300 (Chakra), washes stay alpha-mixed (Tailwind dark `bg-x-500/10`) so they follow each brand's canvas |
| Danger is red; info is not the brand colour | Every kit: red = destructive, orange/amber = caution; info = blue/sky distinct from the brand primary | New `red` and `sky` (≈230°) ramps per brand; `danger → red`, `info → sky`. Orange stays in the ramps (categorical / charts). Signal and Neon keep the rose danger *hover* as identity |
| Tailwind's red reads orange at the ends | red-700 is 27.5° (brick), and a light dark-mode solid (400) at lower chroma reads coral | **Crimson** (requester, 2026-11-30): hue 17° with −6° drift (cools toward wine, never brick), lift −.01, peak chroma .22–.24; danger solid uses step 600 in light (white label 5.0:1) and step 500 in dark (ink label 5.3–5.4:1), hover 700 / 400 |

Result: 23 role pairs per brand × mode (was 15), **138/138 WCAG AA** across Signal, Neon
and Editorial, checked live on `stickersheet/palette.html`.
