import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
      <div class="kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-5 kd:flex kd:flex-col kd:justify-between kd:gap-3" data-testid="fw-picker-card-${fw.id}">
        <div>
          <div class="kd:flex kd:items-center kd:justify-between kd:gap-2">
            <h2 class="kd:text-base kd:font-semibold kd:text-foreground-default">${fw.label}</h2>
            <span class="kd:rounded-kd-md kd:bg-secondary-default kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:text-kd-secondary-foreground">${badge}</span>
          </div>
          <p class="kd:mt-2 kd:text-sm kd:text-foreground-muted">${fw.description}</p>
        </div>
        <div class="kd:flex kd:items-center kd:gap-3">
          <a href="/${fw.id}/" data-testid="fw-link-${fw.id}" class="kd:rounded-kd-lg kd:bg-primary-default kd:px-4 kd:py-2 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline">Buka ${fw.label}</a>
          <a href="/${fw.id}/components/button" data-testid="fw-button-link-${fw.id}" class="kd:text-xs kd:font-medium kd:text-primary-default kd:underline">Halaman Button</a>
        </div>
      </div>`;
  }).join('\n');

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Komerce Design System — Pilih Framework Dokumentasi</title>
  <link rel="stylesheet" href="/_tokens/styles.css" />
</head>
<body data-kd class="kd:min-h-screen kd:bg-background-default kd:text-foreground-default">
  <header data-testid="docs-header" class="kd:border-b kd:border-border-default kd:bg-background-default kd:px-6 kd:py-4">
    <div class="kd:mx-auto kd:flex kd:max-w-5xl kd:items-center kd:justify-between">
      <span class="kd:text-lg kd:font-bold kd:text-foreground-default">Komerce Design System</span>
      <nav aria-label="Pilih Framework" data-testid="fw-toggle" class="kd:flex kd:items-center kd:gap-2">
        ${FRAMEWORKS.map((fw) => `<a href="/${fw.id}/" class="kd:rounded-kd-md kd:border kd:border-border-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline">${fw.label}</a>`).join('')}
      </nav>
    </div>
  </header>
  <main data-testid="docs-main" class="kd:mx-auto kd:max-w-5xl kd:px-6 kd:py-10">
    <section data-testid="fw-picker">
      <h1 class="kd:text-2xl kd:font-bold kd:text-foreground-default">Pilih Framework Dokumentasi</h1>
      <p class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
        Setiap aplikasi dokumentasi dirender secara native menggunakan paket <code>@komerce-design/&lt;fw&gt;</code> tanpa <code>iframe</code>.
      </p>
      <div class="kd:mt-6 kd:grid kd:grid-cols-1 kd:gap-4">
        ${cards}
      </div>
    </section>
  </main>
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

const server = http.createServer((req, res) => {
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

  if (pathname === '/_tokens/styles.css' && fs.existsSync(tokensCssPath)) {
    res.writeHead(200, {
      'Content-Type': 'text/css; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(tokensCssPath).pipe(res);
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
