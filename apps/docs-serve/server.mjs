import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const vue2Dist = path.resolve(__dirname, '../docs-vue2/dist');
const angularDist = path.resolve(__dirname, '../docs-angular/dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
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

function serveApp(res, appDist, relPath) {
  const safeRel = path.posix.normalize('/' + relPath).replace(/^\/+/, '');
  const candidate = path.join(appDist, safeRel);
  if (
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

  if (pathname === '/') {
    res.writeHead(302, { Location: '/vue2/components/button' });
    res.end();
    return;
  }

  if (pathname === '/vue2' || pathname.startsWith('/vue2/')) {
    const rel = pathname.slice('/vue2'.length).replace(/^\/+/, '');
    serveApp(res, vue2Dist, rel);
    return;
  }

  if (pathname === '/angular' || pathname.startsWith('/angular/')) {
    const rel = pathname.slice('/angular'.length).replace(/^\/+/, '');
    serveApp(res, angularDist, rel);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(port, host, () => {
  console.log(`[docs-serve] Listening on http://${host}:${port}`);
});
