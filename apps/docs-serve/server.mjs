import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderGuideDocument } from '../../packages/docs-content/markdown.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const FRAMEWORKS = [
  { id: 'react', label: 'React 19', description: 'Dokumentasi komponen native untuk React 19 + Vite.' },
  { id: 'vue3', label: 'Vue 3', description: 'Dokumentasi komponen native untuk Vue 3 + Vite.' },
  { id: 'vue2', label: 'Vue 2.7', description: 'Dokumentasi komponen native untuk Vue 2.7 + Vite.' },
  { id: 'svelte', label: 'Svelte 5', description: 'Dokumentasi komponen native untuk Svelte + Vite.' },
  { id: 'angular', label: 'Angular 14', description: 'Dokumentasi komponen native untuk Angular 14.2.' },
];

const APP_DISTS = Object.fromEntries(
  FRAMEWORKS.map((fw) => [fw.id, path.resolve(__dirname, `../docs-${fw.id}/dist`)])
);
const tokensCssPath = path.resolve(__dirname, '../../library/tokens/dist/styles.css');
const tokensRawCssPath = path.resolve(__dirname, '../../library/tokens/dist/tokens.css');
const docsCssPath = path.resolve(__dirname, '../../packages/docs-content/styles/docs.css');
const docsMarkdownRoot = path.resolve(__dirname, '../../packages/docs-content/guides');

const GUIDE_NAV_GROUPS = [
  {
    family: 'Token & Panduan',
    items: [
      { slug: 'tokens', title: 'Design Tokens (--kd-*)', file: null },
      { slug: 'getting-started', title: 'Panduan Mulai & Instalasi', file: 'guide/getting-started.md' },
    ],
  },
  {
    family: 'Headless Core',
    items: [
      { slug: 'headless-primitives', title: 'Headless Primitives', file: 'core/headless-primitives.md' },
      { slug: 'headless-form', title: 'Form Controller', file: 'core/headless-form.md' },
      { slug: 'headless-table', title: 'Table Controller', file: 'core/headless-table.md' },
      { slug: 'headless-chart', title: 'Chart Engine', file: 'core/headless-chart.md' },
    ],
  },
  {
    family: 'Pipeline & Arsitektur',
    items: [
      { slug: 'overview', title: 'Ringkasan Pipeline', file: 'guide/overview.md' },
      { slug: 'architecture', title: 'Arsitektur 3-Tier', file: 'guide/architecture.md' },
      { slug: 'figma-plugin', title: 'Plugin Figma', file: 'guide/figma-plugin.md' },
      { slug: 'api-reference', title: 'Referensi CLI & API', file: 'guide/api-reference.md' },
    ],
  },
];

const GUIDE_BY_SLUG = new Map(
  GUIDE_NAV_GROUPS.flatMap((group) => group.items.map((item) => [item.slug, item]))
);

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTopHeader(activeSlug = '') {
  const topLinks = [
    { href: '/guides/tokens', slug: 'tokens', label: 'Design Tokens' },
    { href: '/guides/getting-started', slug: 'getting-started', label: 'Panduan Mulai' },
    { href: '/guides/headless-primitives', slug: 'headless-primitives', label: 'Headless Core' },
    { href: '/guides/architecture', slug: 'architecture', label: 'Arsitektur' },
  ];
  return `
  <header data-testid="docs-header" class="docs-header">
    <div class="docs-header-inner">
      <div class="docs-brand-group">
        <a href="/" class="docs-brand-link">Komerce Design System</a>
      </div>
      <nav aria-label="Dokumentasi Detail" class="docs-picker-nav">
        ${topLinks
          .map((link) => {
            const activeStyle =
              activeSlug === link.slug
                ? ' style="border-color: var(--kd-color-primary-default, #f15a24); color: var(--kd-color-primary-default, #f15a24); font-weight: 600;"'
                : '';
            return `<a href="${link.href}" class="docs-picker-pill-link"${activeStyle}>${link.label}</a>`;
          })
          .join('')}
        <button type="button" class="docs-theme-toggle" data-theme-toggle aria-label="Ganti tema gelap atau terang">
          <span data-theme-icon>🌙</span>
          <span data-theme-label>Gelap</span>
        </button>
      </nav>
    </div>
  </header>`;
}

const THEME_INIT_SCRIPT = `<script>
(function () {
  try {
    var saved = localStorage.getItem('kd-docs-theme');
    var isDark = saved ? saved === 'dark' : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (isDark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
</script>`;

const THEME_AND_MERMAID_SCRIPT = `<script type="module">
  function syncThemeButton() {
    var isDark = document.documentElement.classList.contains('dark');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      var icon = btn.querySelector('[data-theme-icon]');
      var label = btn.querySelector('[data-theme-label]');
      if (icon) icon.textContent = isDark ? '☀️' : '🌙';
      if (label) label.textContent = isDark ? 'Terang' : 'Gelap';
    });
  }
  syncThemeButton();

  document.addEventListener('click', function (e) {
    var toggle = e.target.closest('[data-theme-toggle]');
    if (toggle) {
      var nextDark = !document.documentElement.classList.contains('dark');
      document.documentElement.classList.toggle('dark', nextDark);
      try { localStorage.setItem('kd-docs-theme', nextDark ? 'dark' : 'light'); } catch (err) {}
      syncThemeButton();
      if (window.__kdRenderMermaid) window.__kdRenderMermaid();
      return;
    }
    var zoomBtn = e.target.closest('[data-mermaid-zoom]');
    if (zoomBtn) {
      var card = zoomBtn.closest('[data-mermaid-card]');
      var stage = card && card.querySelector('[data-mermaid-stage]');
      var label = card && card.querySelector('[data-mermaid-zoom-label]');
      if (stage) {
        var action = zoomBtn.getAttribute('data-mermaid-zoom');
        var cur = Number(stage.getAttribute('data-zoom') || '100');
        var next = action === 'reset' ? 100 : action === 'in' ? Math.min(250, cur + 25) : Math.max(50, cur - 25);
        stage.setAttribute('data-zoom', String(next));
        stage.style.transform = 'scale(' + (next / 100) + ')';
        if (label) label.textContent = next + '%';
      }
      return;
    }
    var tab = e.target.closest('[data-code-tab]');
    if (tab) {
      var group = tab.closest('[data-code-group]');
      var idx = tab.getAttribute('data-code-tab');
      group.querySelectorAll('[data-code-tab]').forEach(function (el) {
        el.classList.toggle('is-active', el.getAttribute('data-code-tab') === idx);
      });
      group.querySelectorAll('[data-code-panel]').forEach(function (el) {
        el.classList.toggle('is-active', el.getAttribute('data-code-panel') === idx);
      });
      return;
    }
    var copyBtn = e.target.closest('[data-copy-code]');
    if (copyBtn) {
      var container = copyBtn.closest('.docs-code-panel, .docs-code-card');
      var codeEl = container && container.querySelector('pre code');
      if (codeEl && navigator.clipboard) {
        navigator.clipboard.writeText(codeEl.textContent || '');
        var orig = copyBtn.textContent;
        copyBtn.textContent = 'Tersalin!';
        setTimeout(function () { copyBtn.textContent = orig; }, 1400);
      }
    }
  });

  var tocLinks = Array.from(document.querySelectorAll('.docs-guide-toc-link'));
  var tocTargets = tocLinks
    .map(function (link) {
      var id = (link.getAttribute('href') || '').replace(/^#/, '');
      var target = id ? document.getElementById(id) : null;
      return target ? { link: link, target: target } : null;
    })
    .filter(Boolean);

  function updateActiveToc() {
    if (tocTargets.length === 0) return;
    var active = tocTargets[0];
    var threshold = 110;
    for (var i = 0; i < tocTargets.length; i++) {
      if (tocTargets[i].target.getBoundingClientRect().top <= threshold) {
        active = tocTargets[i];
      }
    }
    tocTargets.forEach(function (item) {
      item.link.classList.toggle('is-active', item === active);
    });
  }

  if (tocTargets.length > 0) {
    updateActiveToc();
    window.addEventListener('scroll', updateActiveToc, { passive: true });
    tocLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        tocLinks.forEach(function (el) { el.classList.toggle('is-active', el === link); });
      });
    });
  }

  var mermaidNodes = Array.from(document.querySelectorAll('pre.mermaid'));
  if (mermaidNodes.length > 0) {
    mermaidNodes.forEach(function (el) {
      el.setAttribute('data-mermaid-src', el.textContent || '');
    });
    import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs')
      .then(function (mod) {
        var mermaid = mod.default;
        window.__kdRenderMermaid = async function () {
          var isDark = document.documentElement.classList.contains('dark');
          mermaid.initialize({ startOnLoad: false, theme: isDark ? 'dark' : 'default' });
          mermaidNodes.forEach(function (el) {
            el.removeAttribute('data-processed');
            el.textContent = el.getAttribute('data-mermaid-src') || '';
          });
          await mermaid.run({ nodes: mermaidNodes });
        };
        window.__kdRenderMermaid();
      })
      .catch(function () {});
  }
</script>`;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function parseArgs(argv) {
  let host = '127.0.0.1';
  let port = Number(process.env.PORT || 4326);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--host' && argv[i + 1]) {
      host = argv[++i];
    } else if (argv[i] === '--port' && argv[i + 1]) {
      port = Number(argv[++i]);
    }
  }
  return { host, port };
}

function resolveDistRoot(appDist) {
  if (fs.existsSync(path.join(appDist, 'index.html'))) return appDist;
  const browserSubdir = path.join(appDist, 'browser');
  if (fs.existsSync(path.join(browserSubdir, 'index.html'))) return browserSubdir;
  return appDist;
}

function renderPickerHtml() {
  const cards = FRAMEWORKS.map((fw) => {
    const distRoot = resolveDistRoot(APP_DISTS[fw.id]);
    const available = fs.existsSync(path.join(distRoot, 'index.html'));
    const badge = available ? 'Tersedia' : 'Belum dibangun';
    return `
      <div class="docs-home-card docs-picker-card" data-testid="fw-picker-card-${fw.id}">
        <div>
          <div class="docs-picker-card-top">
            <h2 class="docs-home-card-title" style="margin:0">${fw.label}</h2>
            <span class="docs-picker-badge">${badge}</span>
          </div>
          <p class="docs-pillar-desc" style="margin-top:8px">${fw.description}</p>
        </div>
        <div class="docs-picker-actions">
          <a href="/${fw.id}/" data-testid="fw-link-${fw.id}" class="docs-home-cta">Buka ${fw.label} →</a>
          <a href="/${fw.id}/components/button" data-testid="fw-button-link-${fw.id}" class="docs-fullscreen-link">Halaman Button</a>
        </div>
      </div>`;
  }).join('\n');

  const ecosystemCards = [
    {
      title: 'Design Tokens (--kd-*)',
      badge: 'Tokens',
      desc: 'Palet warna semantik, tipografi, radius, dan mode gelap/terang yang dibundel di setiap paket.',
      href: '/guides/tokens',
      cta: 'Lihat Tokens →',
    },
    {
      title: 'Panduan Mulai & Instalasi',
      badge: 'Setup',
      desc: 'Konfigurasi .npmrc GitLab Self-Hosted (gitlab.komerce.id), instalasi paket @komerce-design/*, dan setup CSS.',
      href: '/guides/getting-started',
      cta: 'Baca Panduan →',
    },
    {
      title: 'Headless Core (Form, Table, Chart)',
      badge: 'Tier 1',
      desc: 'Mesin state murni bebas framework untuk validasi form, sorting/paginasi tabel, chart, dan tanggal.',
      href: '/guides/headless-primitives',
      cta: 'Eksplor Core →',
    },
    {
      title: 'Arsitektur 3-Tier & CLI',
      badge: 'Pipeline',
      desc: 'Kontrak Mitosis, adapter 5 target framework, plugin Figma, dan referensi CLI kompilasi.',
      href: '/guides/architecture',
      cta: 'Pelajari Arsitektur →',
    },
  ]
    .map(
      (item) => `
      <div class="docs-home-card docs-picker-card">
        <div>
          <div class="docs-picker-card-top">
            <h3 class="docs-home-card-title" style="margin:0">${item.title}</h3>
            <span class="docs-picker-badge">${item.badge}</span>
          </div>
          <p class="docs-pillar-desc" style="margin-top:8px">${item.desc}</p>
        </div>
        <div class="docs-picker-actions">
          <a href="${item.href}" class="docs-btn-secondary">${item.cta}</a>
        </div>
      </div>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Komerce Design System — Dokumentasi Komponen Multi-Framework</title>
  ${THEME_INIT_SCRIPT}
  <link rel="stylesheet" href="/_tokens/styles.css" />
  <link rel="stylesheet" href="/_docs/docs.css" />
</head>
<body class="docs-shell">
  ${renderTopHeader()}
  <main data-testid="docs-main" class="docs-picker-main">
    <div class="docs-page">
      <section class="docs-hero" data-testid="fw-picker">
        <div class="docs-meta-row">
          <span class="docs-picker-badge">Multi-Framework Native</span>
          <span class="docs-picker-badge">Kontrak CSS V0 (kd:)</span>
          <span class="docs-picker-badge">Teruji Playwright E2E</span>
        </div>
        <h1 class="docs-home-title">Satu Design System untuk Seluruh Stack Komerce</h1>
        <p class="docs-home-lead">
          Sistem komponen produksi untuk <strong>React 19</strong>, <strong>Vue 3</strong>, <strong>Vue 2.7</strong>,
          <strong>Svelte 5</strong>, dan <strong>Angular 14</strong>. Setiap dokumentasi dijalankan langsung di runtime native
          masing-masing framework tanpa <code class="docs-inline-code">iframe</code>, lengkap dengan token semantik, engine headless, dan kontrak perilaku terverifikasi.
        </p>
        <div class="docs-hero-actions">
          <a href="/guides/getting-started" class="docs-home-cta">Mulai Cepat →</a>
          <a href="/react/components/button" class="docs-btn-secondary">Jelajahi Komponen (React)</a>
          <code class="docs-install-pill">pnpm add @komerce-design/react</code>
          <a href="/guides/getting-started" class="docs-fullscreen-link">Setup Registry GitLab →</a>
        </div>
      </section>

      <section class="docs-pillars-grid" aria-label="Keunggulan Komerce Design System">
        <div class="docs-pillar-card">
          <div class="docs-pillar-title">Satu Sumber, 5 Framework</div>
          <div class="docs-pillar-desc">
            Paket idiomatik untuk React, Vue 3, Vue 2.7, Svelte 5, dan Angular 14 dengan perilaku serta API yang konsisten.
          </div>
        </div>
        <div class="docs-pillar-card">
          <div class="docs-pillar-title">CSS Terisolasi & Zero-Setup</div>
          <div class="docs-pillar-desc">
            Cukup satu impor <code class="docs-inline-code">styles.css</code> berprefiks <code class="docs-inline-code">kd:</code> — aman di aplikasi Bootstrap maupun Tailwind lama.
          </div>
        </div>
        <div class="docs-pillar-card">
          <div class="docs-pillar-title">Aksesibilitas & Headless Core</div>
          <div class="docs-pillar-desc">
            Patuh WAI-ARIA APG untuk fokus & keyboard, dilengkapi controller headless untuk Form, Table, Chart, dan Date.
          </div>
        </div>
      </section>

      <section aria-label="Daftar Framework" class="docs-section">
        <h2 class="docs-section-title">Dokumentasi Komponen per Framework</h2>
        <div class="docs-home-grid">
          ${cards}
        </div>
      </section>

      <section aria-label="Panduan & Ekosistem" class="docs-section">
        <h2 class="docs-section-title">Panduan, Tokens & Headless Core</h2>
        <div class="docs-home-grid">
          ${ecosystemCards}
        </div>
      </section>
    </div>
  </main>
  ${THEME_AND_MERMAID_SCRIPT}
</body>
</html>`;
}

function rgbToHex(value) {
  const m = String(value || '').match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
  if (!m) return value;
  const r = Number(m[1]).toString(16).padStart(2, '0');
  const g = Number(m[2]).toString(16).padStart(2, '0');
  const b = Number(m[3]).toString(16).padStart(2, '0');
  const a = m[4] !== undefined ? Number(m[4]) : 1;
  if (a < 1) return value;
  return `#${r}${g}${b}`.toUpperCase();
}

function parseCssVarBlock(block) {
  const map = new Map();
  for (const line of String(block || '').split('\n')) {
    const match = line.match(/^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/i);
    if (match) map.set(match[1], match[2].trim());
  }
  return map;
}

const COLOR_GROUP_DEFS = [
  {
    id: 'interactive',
    title: 'Primary, Secondary & Interactive',
    desc: 'Warna aksi utama tombol, tab aktif, switch, link, dan state hover/pressed.',
    match: (slug) => /^(primary|secondary|accent|ghost)-/.test(slug),
  },
  {
    id: 'surface',
    title: 'Background & Surface',
    desc: 'Latar halaman, card, input, panel sekunder, dan backdrop modal.',
    match: (slug) => /^(background|overlay)-/.test(slug),
  },
  {
    id: 'foreground',
    title: 'Foreground & Typography',
    desc: 'Warna teks utama, subjudul, placeholder/muted, dan teks di atas latar gelap.',
    match: (slug) => /^foreground-/.test(slug),
  },
  {
    id: 'border',
    title: 'Border & Focus Ring',
    desc: 'Garis batas komponen dan cincin fokus aksesibilitas keyboard.',
    match: (slug) => /^(border|focus-ring)-/.test(slug),
  },
  {
    id: 'status',
    title: 'Status & Feedback',
    desc: 'Indikator semantik untuk kondisi berhasil, peringatan, error/destruktif, dan info.',
    match: (slug) => /^(success|warning|destructive|info)-/.test(slug),
  },
  {
    id: 'chart',
    title: 'Chart Visualization',
    desc: 'Palet seri data untuk seluruh komponen grafik (ChartBar, ChartLine, ChartPie, dll).',
    match: (slug) => /^chart-/.test(slug),
  },
  {
    id: 'brand',
    title: 'Sub-Brand Komerce',
    desc: 'Identitas warna produk ekosistem Komerce untuk kustomisasi tema atau badge.',
    match: (slug) => /^brand-/.test(slug),
  },
];

function parseTokensFromCss() {
  if (!fs.existsSync(tokensRawCssPath)) {
    return {
      colorGroups: [],
      totalColors: 0,
      typography: [],
      radius: [],
      shadows: [],
      controlHeights: [],
      spacings: [],
      others: [],
    };
  }
  const raw = fs.readFileSync(tokensRawCssPath, 'utf8');
  const rootMatch = raw.match(/:root\s*\{([\s\S]*?)\}/);
  const darkMatch = raw.match(/\.dark\s*\{([\s\S]*?)\}/);
  const lightVars = parseCssVarBlock(rootMatch ? rootMatch[1] : raw);
  const darkVars = parseCssVarBlock(darkMatch ? darkMatch[1] : '');

  const colorItems = [];
  const radius = [];
  const shadows = [];
  const controlHeights = [];
  const spacings = [];
  const others = [];

  for (const [rawName, lightVal] of lightVars.entries()) {
    const kdName = rawName.startsWith('--kd-') ? rawName : `--kd-${rawName.slice(2)}`;
    const darkVal = darkVars.get(rawName) || lightVal;

    if (rawName.startsWith('--color-')) {
      const twSlug = rawName.slice('--color-'.length);
      const cleanSlug = twSlug.replace(/^kd-/, '');
      colorItems.push({
        slug: cleanSlug,
        twSlug,
        cssVar: kdName,
        rawVar: rawName,
        bgClass: `kd:bg-${twSlug}`,
        textClass: `kd:text-${twSlug}`,
        lightVal,
        darkVal,
        lightHex: rgbToHex(lightVal),
        darkHex: rgbToHex(darkVal),
        hasDarkOverride: darkVars.has(rawName) && darkVal !== lightVal,
      });
    } else if (rawName.startsWith('--radius-')) {
      const slug = rawName.slice('--radius-'.length);
      radius.push({
        slug,
        cssVar: kdName,
        twClass: `kd:rounded-${slug}`,
        value: lightVal,
        px: parseFloat(lightVal) || 0,
      });
    } else if (rawName.startsWith('--shadow-')) {
      const slug = rawName.slice('--shadow-'.length);
      const isFocus = slug.startsWith('focus-ring-');
      shadows.push({
        slug,
        label: isFocus ? `Focus Ring ${slug.replace('focus-ring-', '')}` : `Shadow ${slug.toUpperCase()}`,
        cssVar: kdName,
        twClass: isFocus ? `kd:ring-${slug}` : `kd:shadow-${slug}`,
        value: lightVal,
        isFocus,
      });
    } else if (rawName.startsWith('--sizing-control-height-')) {
      const slug = rawName.slice('--sizing-control-height-'.length);
      controlHeights.push({
        slug,
        label: `Control ${slug}`,
        cssVar: kdName,
        value: lightVal,
        px: parseFloat(lightVal) || 0,
      });
    } else if (rawName.startsWith('--spacing-')) {
      const slug = rawName.slice('--spacing-'.length);
      spacings.push({
        slug,
        label: `Spacing ${slug}`,
        cssVar: kdName,
        value: lightVal,
        px: parseFloat(lightVal) || 0,
      });
    } else if (!rawName.startsWith('--font-')) {
      others.push({ name: kdName, value: lightVal });
    }
  }

  colorItems.sort((a, b) => a.slug.localeCompare(b.slug));
  const colorGroups = COLOR_GROUP_DEFS.map((grp) => ({
    ...grp,
    items: colorItems.filter((item) => grp.match(item.slug)),
  })).filter((grp) => grp.items.length > 0);

  const groupedSlugs = new Set(colorGroups.flatMap((g) => g.items.map((i) => i.slug)));
  const ungrouped = colorItems.filter((i) => !groupedSlugs.has(i.slug));
  if (ungrouped.length > 0) {
    colorGroups.push({ id: 'other', title: 'Lainnya', desc: 'Token warna tambahan.', items: ungrouped });
  }

  const typoSpecs = [
    { id: 'heading-1', label: 'Heading 1', prefix: '--font-heading-1', sample: 'Design System Typography', defaultWeight: '600' },
    { id: 'heading-2', label: 'Heading 2', prefix: '--font-heading-2', sample: 'Multi-Framework UI Tokens', defaultWeight: '600' },
    { id: 'heading-3', label: 'Heading 3', prefix: '--font-heading-3', sample: 'Konsisten di 5 Framework', defaultWeight: '600' },
    { id: 'heading-4', label: 'Heading 4', prefix: '--font-heading-4', sample: 'Judul Kartu & Seksi Halaman', defaultWeight: '600' },
    { id: 'paragraph-title', label: 'Paragraph Title', prefix: '--font-paragraph-title', sample: 'Ringkasan Pesanan & Pengiriman Hari Ini', defaultWeight: '500' },
    { id: 'paragraph-body', label: 'Paragraph Body', prefix: '--font-paragraph-body', sample: 'Semua komponen membaca token semantik sehingga mode terang, mode gelap, dan override brand berjalan otomatis.', defaultWeight: '400' },
    { id: 'paragraph-caption', label: 'Paragraph Caption', prefix: '--font-paragraph-caption', sample: 'Diperbarui 5 menit lalu · Disinkronkan dari Figma', defaultWeight: '400' },
    { id: 'paragraph-label', label: 'Paragraph Label', prefix: '--font-paragraph-label', sample: 'BADGE STATUS · MICRO LABEL', defaultWeight: '600' },
  ];

  const typography = typoSpecs
    .map((spec) => {
      const fontSize = lightVars.get(`${spec.prefix}-font-size`);
      if (!fontSize) return null;
      return {
        id: spec.id,
        label: spec.label,
        sample: spec.sample,
        fontSize,
        lineHeight: lightVars.get(`${spec.prefix}-line-height`) || 'normal',
        letterSpacing: lightVars.get(`${spec.prefix}-letter-spacing`) || '0',
        fontWeight: lightVars.get(`${spec.prefix}-weight`) || spec.defaultWeight,
        cssVars: [
          `--kd-${spec.prefix.slice(2)}-font-size`,
          `--kd-${spec.prefix.slice(2)}-line-height`,
        ],
      };
    })
    .filter(Boolean);

  radius.sort((a, b) => a.px - b.px);
  controlHeights.sort((a, b) => a.px - b.px);
  spacings.sort((a, b) => a.px - b.px);

  return {
    colorGroups,
    totalColors: colorItems.length,
    typography,
    radius,
    shadows,
    controlHeights,
    spacings,
    others,
  };
}

const TOKENS_GUIDE_MARKDOWN = `
## Cara Kerja & Pilihan Integrasi

Seluruh komponen Komerce Design System membaca variabel CSS semantik dari Figma yang mendukung **Light Mode** (\`:root\`) dan **Dark Mode** (\`.dark\`) secara otomatis. Pilih pendekatan sesuai kebutuhan aplikasi Anda:

| Kebutuhan Anda | Yang Perlu Di-import | Cara Pakai |
|---|---|---|
| **Hanya pakai komponen DS** (rekomendasi) | \`@komerce-design/<fw>/styles.css\` | Sudah termasuk seluruh token \`--kd-*\` dan utility \`kd:\`. **Zero setup.** |
| **Ganti warna tema / sub-brand** | Tidak perlu paket tambahan | Override variabel \`--kd-color-*\` di CSS root atau container wrapper. |
| **Pakai token di markup HTML/JSX sendiri** | \`@komerce-design/tokens\` | Impor \`tokens.css\` & \`theme.css\` untuk Tailwind v4, atau \`tokens\` di JS/TS. |

::: tip Aman Dipakai Bersama shadcn/ui & Tailwind Lama
Token yang berpotensi bentrok dengan variabel **shadcn/ui** atau skala radius Tailwind v4 sudah diberi namespace \`kd-\` (contoh: \`--kd-color-kd-primary-foreground\` dan \`--kd-radius-kd-md\`). Seluruh utility internal juga memakai prefix \`kd:\` sehingga aman di aplikasi Bootstrap maupun Tailwind v3/v4.
:::

## Kustomisasi Tema, Sub-Brand & Dark Mode

Anda bisa mengubah warna utama komponen (seperti \`Button\`, \`SwitchButton\`, \`Tabs\`, atau \`Slider\`) secara global maupun hanya di satu bagian halaman tanpa menyentuh source komponen:

::: code-group

\`\`\`css [Override CSS (--kd-*)]
/* Terapkan tema sub-brand Kompack secara lokal pada satu container */
.tema-kompack {
  --kd-color-primary-default: var(--kd-color-brand-kompack-primary);
  --kd-color-primary-hover: var(--kd-color-brand-kompack-secondary);
}
\`\`\`

\`\`\`tsx [Override per Komponen (kd:)]
// Gunakan utility berprefiks kd: langsung pada prop className / class
<Button className="kd:bg-brand-komtim-primary kd:hover:bg-brand-komtim-secondary kd:text-kd-primary-foreground">
  Kirim via Komtim
</Button>
\`\`\`

\`\`\`css [Tailwind v4 (@komerce-design/tokens)]
/* src/styles/main.css — pakai token DS di markup aplikasi Anda sendiri */
@import "tailwindcss";
@import "@komerce-design/tokens/tokens.css";
@import "@komerce-design/tokens/theme.css";
@import "@komerce-design/react/styles.css";
\`\`\`

\`\`\`ts [JavaScript / TypeScript & Dark Mode]
import { tokens } from '@komerce-design/tokens';

// Pakai nilai token langsung di konfigurasi chart / canvas
const primaryColor = tokens['color-primary-default'];

// Aktifkan Dark Mode — seluruh token :root otomatis beralih ke .dark
document.documentElement.classList.toggle('dark');
\`\`\`

:::
`;

async function renderTokensBody() {
  const parsed = parseTokensFromCss();
  const guide = await renderGuideDocument(TOKENS_GUIDE_MARKDOWN);

  const totalCount =
    parsed.totalColors +
    parsed.typography.length +
    parsed.radius.length +
    parsed.shadows.length +
    parsed.controlHeights.length +
    parsed.spacings.length;

  const colorSectionsHtml = parsed.colorGroups
    .map((grp) => {
      const cards = grp.items
        .map((tok) => {
          const filterText = `${tok.slug} ${tok.cssVar} ${tok.bgClass} ${tok.lightHex} ${tok.darkHex}`.toLowerCase();
          const swatchHtml = tok.hasDarkOverride
            ? `<div class="docs-token-swatch-pair">
                <div class="docs-token-swatch-half" style="background-color: ${escapeHtml(tok.lightVal)}" title="Light: ${escapeHtml(tok.lightVal)}">
                  <span class="docs-token-mode-pill docs-token-mode-pill--light">☀️ ${escapeHtml(tok.lightHex)}</span>
                </div>
                <div class="docs-token-swatch-half" style="background-color: ${escapeHtml(tok.darkVal)}" title="Dark: ${escapeHtml(tok.darkVal)}">
                  <span class="docs-token-mode-pill docs-token-mode-pill--dark">🌙 ${escapeHtml(tok.darkHex)}</span>
                </div>
              </div>`
            : `<div class="docs-token-swatch-single" style="background-color: ${escapeHtml(tok.lightVal)}" title="${escapeHtml(tok.lightVal)}">
                <span class="docs-token-mode-pill docs-token-mode-pill--light">${escapeHtml(tok.lightHex)}</span>
              </div>`;

          return `
          <div class="docs-token-card-v2" data-token-item data-token-filter="${escapeHtml(filterText)}">
            ${swatchHtml}
            <div class="docs-token-card-body">
              <div class="docs-token-card-title">${escapeHtml(tok.slug)}</div>
              <div class="docs-token-chip-row">
                <button type="button" class="docs-token-chip docs-token-chip--primary" data-token-copy="${escapeHtml(tok.cssVar)}" title="Salin CSS variable">${escapeHtml(tok.cssVar)}</button>
                <button type="button" class="docs-token-chip" data-token-copy="${escapeHtml(tok.bgClass)}" title="Salin class background">${escapeHtml(tok.bgClass)}</button>
              </div>
            </div>
          </div>`;
        })
        .join('\n');

      return `
      <div class="docs-token-group" data-token-group>
        <div class="docs-token-group-head">
          <div>
            <h3 class="docs-token-group-title">${escapeHtml(grp.title)}</h3>
            <p class="docs-token-group-desc">${escapeHtml(grp.desc)}</p>
          </div>
          <span class="docs-picker-badge" data-token-group-count>${grp.items.length} token</span>
        </div>
        <div class="docs-token-grid-v2">${cards}</div>
      </div>`;
    })
    .join('\n');

  const typoHtml = parsed.typography
    .map((t) => {
      const filterText = `${t.id} ${t.label} ${t.fontSize} ${t.cssVars.join(' ')}`.toLowerCase();
      return `
      <div class="docs-token-typo-card" data-token-item data-token-filter="${escapeHtml(filterText)}">
        <div class="docs-token-typo-meta">
          <div class="docs-token-card-title">${escapeHtml(t.label)}</div>
          <div class="docs-token-typo-specs">
            <span>Size <strong>${escapeHtml(t.fontSize)}</strong></span>
            <span>Line <strong>${escapeHtml(t.lineHeight)}</strong></span>
            <span>Weight <strong>${escapeHtml(t.fontWeight)}</strong></span>
            <span>Tracking <strong>${escapeHtml(t.letterSpacing)}</strong></span>
          </div>
          <div class="docs-token-chip-row">
            ${t.cssVars
              .map(
                (v) =>
                  `<button type="button" class="docs-token-chip" data-token-copy="${escapeHtml(v)}" title="Salin CSS variable">${escapeHtml(v)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="docs-token-typo-preview" style="font-size: ${escapeHtml(t.fontSize)}; line-height: ${escapeHtml(t.lineHeight)}; font-weight: ${escapeHtml(t.fontWeight)}; letter-spacing: ${escapeHtml(t.letterSpacing)};">
          ${escapeHtml(t.sample)}
        </div>
      </div>`;
    })
    .join('\n');

  const radiusHtml = parsed.radius
    .map((r) => {
      const filterText = `${r.slug} ${r.cssVar} ${r.twClass} ${r.value}`.toLowerCase();
      return `
      <div class="docs-token-radius-card" data-token-item data-token-filter="${escapeHtml(filterText)}">
        <div class="docs-token-radius-box" style="border-radius: ${escapeHtml(r.value)}"></div>
        <div class="docs-token-card-title">${escapeHtml(r.slug)} · ${escapeHtml(r.value)}</div>
        <div class="docs-token-chip-row">
          <button type="button" class="docs-token-chip docs-token-chip--primary" data-token-copy="${escapeHtml(r.cssVar)}">${escapeHtml(r.cssVar)}</button>
          <button type="button" class="docs-token-chip" data-token-copy="${escapeHtml(r.twClass)}">${escapeHtml(r.twClass)}</button>
        </div>
      </div>`;
    })
    .join('\n');

  const shadowHtml = parsed.shadows
    .map((sh) => {
      const filterText = `${sh.slug} ${sh.label} ${sh.cssVar} ${sh.twClass}`.toLowerCase();
      return `
      <div class="docs-token-shadow-card" data-token-item data-token-filter="${escapeHtml(filterText)}">
        <div class="docs-token-shadow-stage">
          <div class="docs-token-shadow-box" style="box-shadow: ${escapeHtml(sh.value)}">
            <span>${escapeHtml(sh.label)}</span>
          </div>
        </div>
        <div class="docs-token-card-body">
          <div class="docs-token-value">${escapeHtml(sh.value)}</div>
          <div class="docs-token-chip-row">
            <button type="button" class="docs-token-chip docs-token-chip--primary" data-token-copy="${escapeHtml(sh.cssVar)}">${escapeHtml(sh.cssVar)}</button>
            <button type="button" class="docs-token-chip" data-token-copy="${escapeHtml(sh.twClass)}">${escapeHtml(sh.twClass)}</button>
          </div>
        </div>
      </div>`;
    })
    .join('\n');

  const sizingRowsHtml = [...parsed.controlHeights, ...parsed.spacings]
    .map((s) => {
      const filterText = `${s.slug} ${s.label} ${s.cssVar} ${s.value}`.toLowerCase();
      const barWidth = Math.min(100, Math.max(2, Math.round((s.px / 96) * 100)));
      return `
      <div class="docs-token-sizing-row" data-token-item data-token-filter="${escapeHtml(filterText)}">
        <div class="docs-token-sizing-info">
          <span class="docs-token-card-title">${escapeHtml(s.label)}</span>
          <button type="button" class="docs-token-chip" data-token-copy="${escapeHtml(s.cssVar)}">${escapeHtml(s.cssVar)}</button>
        </div>
        <div class="docs-token-sizing-bar-wrap">
          <div class="docs-token-sizing-bar" style="width: ${barWidth}%"></div>
          <span class="docs-token-sizing-val">${escapeHtml(s.value)}</span>
        </div>
      </div>`;
    })
    .join('\n');

  const explorerHtml = `
    <div class="docs-page">
      <section class="docs-hero">
        <div class="docs-meta-row">
          <span class="docs-picker-badge">@komerce-design/tokens</span>
          <span class="docs-picker-badge">Light &amp; Dark Mode</span>
          <span class="docs-picker-badge">Sinkron Figma</span>
        </div>
        <h1 class="docs-home-title">Design Tokens</h1>
        <p class="docs-home-lead">
          Fondasi visual Komerce Design System untuk warna semantik, sub-brand, tipografi, border radius, shadow, dan skala dimensi.
          Semua komponen sudah membundel token ini secara otomatis melalui <code class="docs-inline-code">styles.css</code>.
        </p>
      </section>

      <article class="docs-prose">
        ${guide.html}
      </article>

      <section class="docs-section" id="token-explorer">
        <h2 class="docs-section-title">Token Explorer Interaktif</h2>
        <p class="docs-token-group-desc" style="margin-bottom: 16px;">
          Klik chip mana saja untuk menyalin nama variabel CSS (<code class="docs-inline-code">--kd-*</code>) atau utility class Tailwind ke clipboard.
        </p>

        <div class="docs-token-toolbar">
          <div class="docs-token-tabs" role="tablist" aria-label="Kategori Design Token">
            <button type="button" class="docs-token-tab is-active" data-token-tab="all">Semua <span class="docs-token-tab-count">${totalCount}</span></button>
            <button type="button" class="docs-token-tab" data-token-tab="colors">Warna <span class="docs-token-tab-count">${parsed.totalColors}</span></button>
            <button type="button" class="docs-token-tab" data-token-tab="typography">Tipografi <span class="docs-token-tab-count">${parsed.typography.length}</span></button>
            <button type="button" class="docs-token-tab" data-token-tab="radius">Radius <span class="docs-token-tab-count">${parsed.radius.length}</span></button>
            <button type="button" class="docs-token-tab" data-token-tab="shadows">Shadow &amp; Focus <span class="docs-token-tab-count">${parsed.shadows.length}</span></button>
            <button type="button" class="docs-token-tab" data-token-tab="sizing">Spacing &amp; Tinggi <span class="docs-token-tab-count">${parsed.controlHeights.length + parsed.spacings.length}</span></button>
          </div>
          <input type="search" class="docs-token-search" data-token-search placeholder="Cari token (mis. primary, kompack, heading, md, shadow)..." aria-label="Cari design token" />
        </div>

        <div class="docs-token-toast" data-token-toast hidden></div>

        <div class="docs-token-panel" data-token-panel="colors">
          <h2 id="token-warna" class="docs-section-title">Token Warna Semantik &amp; Sub-Brand (${parsed.totalColors})</h2>
          ${colorSectionsHtml}
        </div>

        <div class="docs-token-panel" data-token-panel="typography">
          <h2 id="token-tipografi" class="docs-section-title">Skala Tipografi — Plus Jakarta Sans (${parsed.typography.length})</h2>
          <div class="docs-token-typo-list" data-token-group>${typoHtml}</div>
        </div>

        <div class="docs-token-panel" data-token-panel="radius">
          <h2 id="token-radius" class="docs-section-title">Border Radius (${parsed.radius.length})</h2>
          <div class="docs-token-radius-grid" data-token-group>${radiusHtml}</div>
        </div>

        <div class="docs-token-panel" data-token-panel="shadows">
          <h2 id="token-shadow" class="docs-section-title">Elevation Shadow &amp; Focus Ring (${parsed.shadows.length})</h2>
          <div class="docs-token-shadow-grid" data-token-group>${shadowHtml}</div>
        </div>

        <div class="docs-token-panel" data-token-panel="sizing">
          <h2 id="token-sizing" class="docs-section-title">Control Height &amp; Spacing (${parsed.controlHeights.length + parsed.spacings.length})</h2>
          <div class="docs-token-sizing-list" data-token-group>${sizingRowsHtml}</div>
        </div>

        <div class="docs-status-card" data-token-empty hidden>
          Tidak ada token yang cocok dengan kata kunci pencarian Anda.
        </div>
      </section>
    </div>
    <script>
      (function () {
        var activeTab = 'all';
        var searchInput = document.querySelector('[data-token-search]');
        var toast = document.querySelector('[data-token-toast]');
        var emptyState = document.querySelector('[data-token-empty]');
        var panels = Array.from(document.querySelectorAll('[data-token-panel]'));
        var toastTimer = null;

        function applyFilters() {
          var q = (searchInput && searchInput.value ? searchInput.value : '').trim().toLowerCase();
          var visibleItems = 0;

          panels.forEach(function (panel) {
            var panelName = panel.getAttribute('data-token-panel');
            var tabMatch = activeTab === 'all' || activeTab === panelName;
            if (!tabMatch) {
              panel.hidden = true;
              return;
            }
            var panelMatches = 0;
            panel.querySelectorAll('[data-token-group]').forEach(function (group) {
              var groupMatches = 0;
              group.querySelectorAll('[data-token-item]').forEach(function (item) {
                var hay = item.getAttribute('data-token-filter') || '';
                var hit = !q || hay.indexOf(q) !== -1;
                item.hidden = !hit;
                if (hit) groupMatches++;
              });
              group.hidden = groupMatches === 0;
              var countBadge = group.querySelector('[data-token-group-count]');
              if (countBadge) countBadge.textContent = groupMatches + ' token';
              panelMatches += groupMatches;
            });
            panel.hidden = panelMatches === 0;
            visibleItems += panelMatches;
          });

          if (emptyState) emptyState.hidden = visibleItems > 0;
        }

        document.addEventListener('click', function (e) {
          var tabBtn = e.target.closest('[data-token-tab]');
          if (tabBtn) {
            activeTab = tabBtn.getAttribute('data-token-tab') || 'all';
            document.querySelectorAll('[data-token-tab]').forEach(function (btn) {
              btn.classList.toggle('is-active', btn === tabBtn);
            });
            applyFilters();
            return;
          }

          var copyBtn = e.target.closest('[data-token-copy]');
          if (copyBtn) {
            var text = copyBtn.getAttribute('data-token-copy') || '';
            if (text && navigator.clipboard) {
              navigator.clipboard.writeText(text).catch(function () {});
            }
            if (toast) {
              toast.innerHTML = 'Tersalin ke clipboard: <code>' + text.replace(/</g, '&lt;') + '</code>';
              toast.hidden = false;
              clearTimeout(toastTimer);
              toastTimer = setTimeout(function () { toast.hidden = true; }, 2200);
            }
          }
        });

        if (searchInput) {
          searchInput.addEventListener('input', applyFilters);
        }
      })();
    </script>`;

  const headings = [
    ...guide.headings,
    { id: 'token-explorer', text: 'Token Explorer Interaktif' },
    { id: 'token-warna', text: 'Token Warna' },
    { id: 'token-tipografi', text: 'Skala Tipografi' },
    { id: 'token-radius', text: 'Border Radius' },
    { id: 'token-shadow', text: 'Shadow & Focus Ring' },
    { id: 'token-sizing', text: 'Spacing & Tinggi Kontrol' },
  ];

  return { html: explorerHtml, headings };
}

const GUIDE_ITEMS = GUIDE_NAV_GROUPS.flatMap((group) => group.items);

async function renderGuidePageHtml(slug) {
  const itemIndex = GUIDE_ITEMS.findIndex((entry) => entry.slug === slug);
  if (itemIndex === -1) return null;
  const item = GUIDE_ITEMS[itemIndex];

  let contentHtml = '';
  let headings = [];
  if (slug === 'tokens') {
    const tokensPage = await renderTokensBody();
    contentHtml = tokensPage.html;
    headings = tokensPage.headings;
  } else {
    const filePath = path.join(docsMarkdownRoot, item.file);
    if (!fs.existsSync(filePath)) return null;
    const md = fs.readFileSync(filePath, 'utf8');
    const rendered = await renderGuideDocument(md);
    contentHtml = `<article class="docs-prose">${rendered.html}</article>`;
    headings = rendered.headings;
  }

  const prevItem = itemIndex > 0 ? GUIDE_ITEMS[itemIndex - 1] : null;
  const nextItem = itemIndex < GUIDE_ITEMS.length - 1 ? GUIDE_ITEMS[itemIndex + 1] : null;
  const pagerHtml = `
    <div class="docs-guide-pager">
      ${
        prevItem
          ? `<a href="/guides/${prevItem.slug}" class="docs-guide-pager-link"><span class="docs-guide-pager-label">← Sebelumnya</span><span class="docs-guide-pager-title">${escapeHtml(prevItem.title)}</span></a>`
          : '<span></span>'
      }
      ${
        nextItem
          ? `<a href="/guides/${nextItem.slug}" class="docs-guide-pager-link" style="text-align:right"><span class="docs-guide-pager-label">Berikutnya →</span><span class="docs-guide-pager-title">${escapeHtml(nextItem.title)}</span></a>`
          : '<span></span>'
      }
    </div>`;

  const tocHtml =
    headings.length > 0
      ? `<aside class="docs-guide-toc" aria-label="Di Halaman Ini">
          <div class="docs-guide-toc-title">Di Halaman Ini</div>
          <nav class="docs-guide-toc-list">
            ${headings
              .map(
                (h) =>
                  `<a href="#${escapeHtml(h.id)}" class="docs-guide-toc-link">${escapeHtml(h.text)}</a>`
              )
              .join('')}
          </nav>
        </aside>`
      : '';

  const sidebarHtml = GUIDE_NAV_GROUPS.map(
    (group) => `
      <div class="docs-sidebar-family">
        <div class="docs-sidebar-family-title">${escapeHtml(group.family)}</div>
        <div class="docs-sidebar-list">
          ${group.items
            .map((entry) => {
              const cls = entry.slug === slug ? 'docs-nav-link docs-nav-link--active' : 'docs-nav-link';
              return `<a href="/guides/${entry.slug}" class="${cls}">${escapeHtml(entry.title)}</a>`;
            })
            .join('')}
        </div>
      </div>`
  ).join('\n');

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(item.title)} — Komerce Design System</title>
  ${THEME_INIT_SCRIPT}
  <link rel="stylesheet" href="/_tokens/styles.css" />
  <link rel="stylesheet" href="/_docs/docs.css" />
</head>
<body class="docs-shell">
  ${renderTopHeader(slug)}
  <div class="docs-layout-grid">
    <nav class="docs-sidebar" aria-label="Navigasi Panduan">
      <div class="docs-sidebar-home">
        <a href="/" class="docs-nav-link docs-nav-link--muted">← Pilih Framework</a>
      </div>
      ${sidebarHtml}
    </nav>
    <main class="docs-main">
      <div class="docs-guide-shell">
        <div>${contentHtml}${pagerHtml}</div>
        ${tocHtml}
      </div>
    </main>
  </div>
  ${THEME_AND_MERMAID_SCRIPT}
</body>
</html>`;
}

function serveApp(res, rawAppDist, relPath) {
  const appDist = resolveDistRoot(rawAppDist);
  const safeRel = path.posix.normalize('/' + relPath).replace(/^\/+/, '');
  const candidate = path.join(appDist, safeRel);
  if (
    safeRel &&
    candidate.startsWith(appDist) &&
    fs.existsSync(candidate) &&
    fs.statSync(candidate).isFile()
  ) {
    const ext = path.extname(candidate).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(candidate).pipe(res);
    return;
  }

  const indexHtml = path.join(appDist, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(indexHtml).pipe(res);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

const { host, port } = parseArgs(process.argv.slice(2));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${host}:${port}`);
  const pathname = url.pathname;

  if (pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    res.end(renderPickerHtml());
    return;
  }

  if (pathname === '/guides' || pathname === '/guides/') {
    res.writeHead(302, { Location: '/guides/tokens' });
    res.end();
    return;
  }

  if (pathname.startsWith('/guides/')) {
    const slug = pathname.slice('/guides/'.length).replace(/\/+$/, '');
    const html = await renderGuidePageHtml(slug);
    if (html) {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
      });
      res.end(html);
      return;
    }
  }

  if (pathname === '/_tokens/styles.css' && fs.existsSync(tokensCssPath)) {
    res.writeHead(200, {
      'Content-Type': 'text/css; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(tokensCssPath).pipe(res);
    return;
  }

  if (pathname === '/_docs/docs.css' && fs.existsSync(docsCssPath)) {
    res.writeHead(200, {
      'Content-Type': 'text/css; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(docsCssPath).pipe(res);
    return;
  }

  for (const fw of FRAMEWORKS) {
    const prefix = `/${fw.id}`;
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      const rel = pathname.slice(prefix.length).replace(/^\/+/, '');
      serveApp(res, APP_DISTS[fw.id], rel);
      return;
    }
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(port, host, () => {
  console.log(`[docs-serve] Listening on http://${host}:${port}`);
});
