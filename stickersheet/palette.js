// Void DS — palette / brand sheet renderer.
// Brand metadata comes from @void-ds/tokens (dist/iife/void-tokens.js → window.VoidTokens);
// every colour shown is read back from the built CSS custom properties.
const BRANDS = VoidTokens.brands;
const STATUS = [...VoidTokens.statuses];

// Role chips, grouped the way components consume them.
const CHIP_GROUPS = [
  ['Surfaces', ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'surface-raised', 'surface-overlay', 'surface-selected', 'field']],
  ['Text', ['text-strong', 'text', 'text-muted', 'text-subtle', 'code-fg']],
  ['Lines & fills', ['border-subtle', 'border', 'border-strong', 'hairline', 'hairline-strong', 'fill-hover', 'fill-active', 'focus']],
  ['Brand', ['accent', 'accent-hover', 'accent-fg', 'accent-wash', 'accent-muted', 'secondary', 'secondary-hover']],
];
// Tone slots (Chakra colorPalette model). accent maps onto the same slot names.
const TONES = ['accent', ...STATUS];
const TONE_SLOTS = [
  ['wash', 'subtle bg'], ['muted', 'hover bg'], ['border', 'ring'], ['base', 'solid'], ['hover', 'solid hover'], ['fg', 'text'], ['on', 'on solid'],
];
const toneRole = (tone, slot) => {
  if (tone === 'accent') return { wash: 'accent-wash', muted: 'accent-muted', border: 'accent-ring', base: 'accent', hover: 'accent-hover', fg: 'accent', on: 'accent-fg' }[slot];
  return slot === 'base' ? tone : `${tone}-${slot}`;
};
const PAIRS = [
  ['text', 'surface-0', 4.5, 'Body text / canvas'],
  ['text-muted', 'surface-raised', 4.5, 'Muted text / card'],
  ['text-muted', 'surface-overlay', 4.5, 'Muted text / menu, dialog'],
  ['text-subtle', 'field', 4.5, 'Placeholder / input'],
  ['accent', 'surface-0', 4.5, 'Link / canvas'],
  ['accent-fg', 'accent', 4.5, 'Label / primary button'],
  ['accent-fg', 'accent-hover', 4.5, 'Label / primary hover'],
  ['accent', 'accent-muted', 4.5, 'Label / soft button hover'],
  ['secondary-fg', 'secondary', 4.5, 'Label / secondary role'],
  ['code-fg', 'surface-2', 4.5, 'Inline code'],
  ...STATUS.map((s) => [`${s}-fg`, `${s}-wash`, 4.5, `${s[0].toUpperCase()}${s.slice(1)} alert, badge`]),
  ...STATUS.map((s) => [`${s}-on`, s, 4.5, `${s[0].toUpperCase()}${s.slice(1)} solid badge, button`]),
  ['danger-on', 'danger-hover', 4.5, 'Danger button hover'],
  ['danger-fg', 'danger-muted', 4.5, 'Soft danger hover'],
  ['border-strong', 'surface-0', 3, 'Strong border (non-text)'],
  ['focus', 'surface-0', 3, 'Focus ring (non-text)'],
  ['focus', 'surface-overlay', 3, 'Focus ring in overlays'],
];

// ── Color probing (canvas → sRGB, works for oklch/color-mix/light-dark) ──────
const cvs = document.createElement('canvas');
cvs.width = cvs.height = 1;
const ctx = cvs.getContext('2d', { willReadFrequently: true });
// Translucent roles (hairline, fill-*, field in dark) are composited over the
// panel's surface-0, which is what the eye and WCAG actually see.
function rgbOf(probe, cssValue) {
  probe.style.color = 'var(--void-sys-color-surface-0)';
  const base = getComputedStyle(probe).color;
  probe.style.color = cssValue;
  const c = getComputedStyle(probe).color;
  ctx.fillStyle = '#000';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1, 1);
  ctx.fillStyle = c;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}
const hex = (rgb) => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

// ── Rendering ────────────────────────────────────────────────────────────────
const sysVar = (k) => `var(--void-sys-color-${k})`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function sampleUI() {
  const tones = STATUS.map((s) => [s, s[0].toUpperCase() + s.slice(1)]);
  return `
  <div class="ss-sample">
    <article class="void-card">
      <div class="void-card__header"><div><p class="void-eyebrow">Card · surface-raised</p><h3 class="void-card__title">Deck analytics are ready</h3><p class="void-card__description">Muted metadata · 3 min read</p></div></div>
      <div class="void-card__body">
        <p class="void-text" data-size="sm">Body copy in the theme's body face, with inline <code class="void-code">--void-sys-color-accent</code> and a <a class="void-link" href="#" onclick="return false">text link</a>.</p>
        <div class="ss-row">
          <button class="void-button">Primary</button>
          <button class="void-button" data-force="hover" title="forced :hover">Hover</button>
          <button class="void-button" data-variant="secondary">Secondary</button>
          <button class="void-button" data-variant="soft">Soft</button>
          <button class="void-button" data-variant="ghost" data-tone="neutral">Ghost</button>
          <button class="void-button" data-variant="danger">Delete</button>
          <button class="void-button" data-force="focus" title="forced :focus-visible">Focus</button>
        </div>
        <div class="ss-row"><span class="void-badge">Neutral</span><span class="void-badge" data-tone="accent">Accent</span>${tones.map(([s, l]) => `<span class="void-badge" data-tone="${s}">${l}</span>`).join('')}</div>
        <div class="ss-fields">
          <div class="void-field"><span class="void-label">Default</span><input class="void-input" placeholder="Placeholder"></div>
          <div class="void-field"><span class="void-label">Focus</span><input class="void-input" value="Focused" data-force="focus"></div>
          <div class="void-field"><span class="void-label">Invalid</span><input class="void-input" value="Bad value" aria-invalid="true"></div>
        </div>
      </div>
      <div class="void-card__footer"><button class="void-button" data-variant="secondary" data-size="sm">Cancel</button><button class="void-button" data-size="sm">Save</button></div>
    </article>
    <div class="ss-alerts">
      ${tones.map(([s, l]) => `<div class="void-alert" data-variant="surface" data-tone="${s}"><div class="void-alert__title">${l}</div><div class="void-alert__body">Alert text on the ${s} wash.</div></div>`).join('')}
    </div>
  </div>`;
}

function toneMatrix() {
  return `<table class="pg-tones"><thead><tr><th></th>${TONE_SLOTS.map(([k, d]) => `<th>${k}<small>${d}</small></th>`).join('')}<th>sample</th></tr></thead><tbody>
    ${TONES.map((tone) => `<tr><th>${tone}</th>${TONE_SLOTS.map(([k]) => {
      const role = toneRole(tone, k);
      return `<td><span class="pg-tone" style="background:${sysVar(role)}" title="--void-sys-color-${role}"></span><i data-role="${role}"></i></td>`;
    }).join('')}<td><div class="ss-row" style="gap:6px;flex-wrap:nowrap"><span class="void-badge" data-tone="${tone}">Badge</span><button class="void-button" data-size="xs" data-variant="soft" data-tone="${tone}">Soft</button><button class="void-button" data-size="xs" data-tone="${tone}">Solid</button></div></td></tr>`).join('')}
  </tbody></table>`;
}

function elevation() {
  return `<div class="pg-elev">${['xs', 'sm', 'md', 'lg', 'xl'].map((k) => `<div style="box-shadow:var(--void-sys-shadow-${k}), 0 0 0 1px var(--void-sys-color-hairline)">shadow-${k}</div>`).join('')}</div>`;
}

function render() {
  const nav = document.getElementById('nav');
  const main = document.getElementById('candidates');
  renderPlayground();

  for (const t of BRANDS) {
    const famNames = Object.keys(t.families);
    const section = document.createElement('section');
    section.className = 'pg-candidate';
    section.id = t.id;
    section.innerHTML = `
      <header class="pg-candidate__head" data-void-brand="${t.id}">
        <span class="pg-letter">${t.letter}</span>
        <div>
          <h2 class="pg-name" style="font-family: var(--void-sys-font-display)">${t.name}${t.isDefault ? ' <span class="pg-default">default</span>' : ''} <code class="pg-attr">data-void-brand="${t.id}"</code></h2>
          <p class="pg-tagline">${esc(t.tagline)}</p>
          <p class="pg-source">Source: ${esc(t.source)}</p>
          ${t.changes.length ? `<details class="pg-changes" open><summary>Changes vs source (${t.changes.length})</summary><ul>${t.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></details>` : ''}
          <p class="pg-source">Personality: ${Object.entries(t.personality).map(([k, v]) => `<code>${k}: ${esc(v.length > 34 ? v.slice(0, 32) + '…' : v)}</code>`).join(' ')}</p>
          <p class="pg-source">Type: display ${esc(t.fonts.display.split(',')[0])} · body ${esc(t.fonts.body.split(',')[0])} · mono ${esc(t.fonts.mono.split(',')[0])}</p>
        </div>
        <div class="pg-score" data-score></div>
      </header>
      <div class="pg-ramps" data-void-brand="${t.id}">
        ${famNames.map((f) => {
          const steps = t.families[f].steps;
          return `<div class="pg-ramp"><span class="pg-ramp__name">${f}</span>${steps
            .map((s) => `<span class="pg-swatch" style="background:var(--void-ref-color-${f}-${s})" data-ref="--void-ref-color-${f}-${s}"><b>${s}</b><i></i></span>`)
            .join('')}</div>`;
        }).join('')}
        <span class="pg-probe"></span>
      </div>
      <div class="pg-modes">
        ${['light', 'dark'].map((mode) => `
        <div class="ss-panel" data-void-brand="${t.id}" data-void-mode="${mode}">
          <div class="ss-panel__title">${mode}</div>
          ${CHIP_GROUPS.map(([g, roles]) => `<div><div class="pg-group">${g}</div><div class="ss-chips">
            ${roles.map((r) => `<div class="ss-chip"><span style="background:${sysVar(r)}"></span><code>${r}</code><i data-role="${r}"></i></div>`).join('')}
          </div></div>`).join('')}
          <div><div class="pg-group">Tone slots</div>${toneMatrix()}</div>
          <div><div class="pg-group">Elevation · hairline ring + shadow on surface-raised</div>${elevation()}</div>
          <div class="pg-group">Contrast (WCAG 2.2)</div>
          <table class="ss-contrast"><tbody></tbody></table>
          ${sampleUI()}
          <span class="pg-probe"></span>
        </div>`).join('')}
      </div>`;
    main.append(section);

    // ramp hexes
    const rampProbe = section.querySelector('.pg-ramps .pg-probe');
    section.querySelectorAll('.pg-swatch').forEach((sw) => {
      const rgb = rgbOf(rampProbe, `var(${sw.dataset.ref})`);
      sw.querySelector('i').textContent = hex(rgb);
      sw.title = `${sw.dataset.ref}\n${hex(rgb)}`;
      sw.classList.toggle('is-light', lum(rgb) > 0.4);
    });

    // per-mode chips + contrast
    const scores = [];
    section.querySelectorAll('.ss-panel').forEach((panel) => {
      const probe = panel.querySelector('.pg-probe');
      panel.querySelectorAll('[data-role]').forEach((el) => {
        el.textContent = hex(rgbOf(probe, sysVar(el.dataset.role)));
      });
      let pass = 0;
      const rows = PAIRS.map(([fg, bg, target, label]) => {
        const r = ratio(rgbOf(probe, sysVar(fg)), rgbOf(probe, sysVar(bg)));
        const ok = r >= target;
        if (ok) pass++;
        const verdict = ok ? 'pass' : r >= 3 && target > 3 ? 'large' : 'fail';
        const text = ok ? (target === 3 ? '3:1 ✓' : r >= 7 ? 'AAA' : 'AA') : verdict === 'large' ? 'AA large only' : 'Fail';
        return `<tr><td><span class="ss-pair" style="color:${sysVar(fg)};background:${sysVar(bg)}">Aa</span></td><td>${label}<br><code>${fg} / ${bg}</code></td><td class="ss-ratio">${r.toFixed(2)}</td><td><span class="ss-verdict" data-v="${verdict}">${text}</span></td></tr>`;
      });
      panel.querySelector('.ss-contrast tbody').innerHTML = rows.join('');
      scores.push(`${panel.dataset.voidMode} ${pass}/${PAIRS.length}`);
    });
    section.querySelector('[data-score]').innerHTML = scores.map((s) => `<span>${s}</span>`).join('');
    nav.insertAdjacentHTML('beforeend', `<a href="#${t.id}"><b>${t.letter}</b> ${t.name} <small>${scores.join(' · ')}</small></a>`);
  }
}

function renderPlayground() {
  const host = document.getElementById('playground');
  const group = (target, attr, values, current) => `
    <div class="pg-seg" role="group" aria-label="${target} ${attr}">
      ${values.map(([v, label]) => `<button type="button" data-target="${target}" data-attr="${attr}" data-value="${v}" aria-pressed="${v === current}">${label}</button>`).join('')}
    </div>`;
  const brandOpts = BRANDS.map((b) => [b.id, b.name.replace('Void ', '')]);
  const modeOpts = [['light', 'Light'], ['dark', 'Dark']];
  host.innerHTML = `
    <div class="pg-play__controls">
      <div><span class="pg-play__label">App shell</span>${group('play', 'brand', brandOpts, 'signal')}${group('play', 'mode', modeOpts, 'dark')}</div>
      <div><span class="pg-play__label">Nested card</span>${group('nested', 'brand', brandOpts, 'editorial')}${group('nested', 'mode', modeOpts, 'light')}</div>
    </div>
    <div class="ss-panel pg-play__stage" id="play" data-void-brand="signal" data-void-mode="dark">
      <div class="ss-panel__title" data-attrs="play"></div>
      <div class="pg-play__grid">
        ${sampleUI()}
        <div class="ss-panel pg-nested" id="nested" data-void-brand="editorial" data-void-mode="light">
          <div class="ss-panel__title" data-attrs="nested"></div>
          <p class="void-eyebrow">Essay · nested brand</p>
          <h3 class="void-heading">Why the cascade is the API</h3>
          <p class="void-text">This card sits inside the app shell but carries its own <code class="void-code">data-void-brand</code> and <code class="void-code">data-void-mode</code>. Same markup, same component CSS. Only the sys variables change at this boundary.</p>
          <p class="void-text" data-tone="muted">8 min read · Nov 25</p>
          <div class="ss-row">
            <button class="void-button">Read essay</button>
            <button class="void-button" data-variant="secondary">Save</button>
            <span class="void-badge" data-tone="info">RFC</span>
          </div>
          <div class="void-alert" data-variant="surface" data-tone="warning"><div class="void-alert__title">Draft</div><div class="void-alert__body">Nested alerts follow the nested brand too.</div></div>
        </div>
      </div>
    </div>`;
  const sync = () => {
    for (const id of ['play', 'nested']) {
      const el = document.getElementById(id);
      host.querySelector(`[data-attrs="${id}"]`).textContent = `data-void-brand="${el.dataset.voidBrand}" data-void-mode="${el.dataset.voidMode}"`;
    }
  };
  host.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-target]');
    if (!btn) return;
    document.getElementById(btn.dataset.target).setAttribute(`data-void-${btn.dataset.attr}`, btn.dataset.value);
    btn.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    sync();
  });
  sync();
}

if (document.fonts?.ready) document.fonts.ready.then(render);
else render();
