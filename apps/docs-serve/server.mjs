import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {
  APP_DISTS,
  FRAMEWORKS,
  docsCssPath,
  renderGuidePageHtml,
  renderPickerHtml,
  resolveDistRoot,
  tokensCssPath,
} from './render.mjs';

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
