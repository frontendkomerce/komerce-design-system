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
const docsMarkdownRoot = path.resolve(__dirname, '../docs');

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

function parseTokensFromCss() {
  if (!fs.existsSync(tokensRawCssPath)) return { colors: [], others: [] };
  const raw = fs.readFileSync(tokensRawCssPath, 'utf8');
  const rootMatch = raw.match(/:root\s*\{([\s\S]*?)\}/);
  const body = rootMatch ? rootMatch[1] : raw;
  const colors = [];
  const others = [];
  for (const line of body.split('\n')) {
    const match = line.match(/^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/i);
    if (!match) continue;
    const name = match[1];
    const kdName = name.startsWith('--kd-') ? name : `--kd-${name.slice(2)}`;
    const value = match[2].trim();
    if (name.startsWith('--color-') || value.startsWith('rgb') || value.startsWith('#')) {
      colors.push({ name: kdName, value });
    } else {
      others.push({ name: kdName, value });
    }
  }
  return { colors, others };
}

function renderTokensBody() {
  const { colors, others } = parseTokensFromCss();
  const colorCards = colors
    .map(
      (tok) => `
      <div class="docs-token-card">
        <div class="docs-token-swatch" style="background-color: ${escapeHtml(tok.value)}"></div>
        <div>
          <div class="docs-token-name">${escapeHtml(tok.name)}</div>
          <div class="docs-token-value">${escapeHtml(tok.value)}</div>
        </div>
      </div>`
    )
    .join('\n');

  const otherRows = others
    .map(
      (tok) => `
      <tr>
        <td><code>${escapeHtml(tok.name)}</code></td>
        <td><code>${escapeHtml(tok.value)}</code></td>
      </tr>`
    )
    .join('\n');

  return `
    <div class="docs-page">
      <section class="docs-hero">
        <div class="docs-meta-row">
          <span class="docs-picker-badge">@komerce-design/tokens</span>
          <span class="docs-picker-badge">Kontrak CSS V0</span>
        </div>
        <h1 class="docs-home-title">Design Tokens (--kd-*)</h1>
        <p class="docs-home-lead">
          Seluruh paket framework sudah membundel CSS siap pakai (<code class="docs-inline-code">@komerce-design/&lt;fw&gt;/styles.css</code>)
          dengan prefix <code class="docs-inline-code">kd:</code> dan variabel <code class="docs-inline-code">--kd-*</code>.
          Untuk markup aplikasi sendiri yang memakai utility DS, impor <code class="docs-inline-code">@komerce-design/tokens/theme.css</code>.
        </p>
      </section>

      <section class="docs-section">
        <h2 id="token-warna" class="docs-section-title">Token Warna Semantik (${colors.length})</h2>
        <div class="docs-token-grid">${colorCards}</div>
      </section>

      ${
        others.length > 0
          ? `<section class="docs-section">
              <h2 id="token-lainnya" class="docs-section-title">Token Tipografi, Radius & Lainnya (${others.length})</h2>
              <div class="docs-table-wrap">
                <table class="docs-table">
                  <thead><tr><th>Variabel</th><th>Nilai</th></tr></thead>
                  <tbody>${otherRows}</tbody>
                </table>
              </div>
            </section>`
          : ''
      }
    </div>`;
}

const GUIDE_ITEMS = GUIDE_NAV_GROUPS.flatMap((group) => group.items);

async function renderGuidePageHtml(slug) {
  const itemIndex = GUIDE_ITEMS.findIndex((entry) => entry.slug === slug);
  if (itemIndex === -1) return null;
  const item = GUIDE_ITEMS[itemIndex];

  let contentHtml = '';
  let headings = [];
  if (slug === 'tokens') {
    contentHtml = renderTokensBody();
    headings = [
      { id: 'token-warna', text: 'Token Warna Semantik' },
      { id: 'token-lainnya', text: 'Token Tipografi, Radius & Lainnya' },
    ];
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
