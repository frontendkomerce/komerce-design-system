import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { docsContentPlugin } from './vite-plugin-docs-content.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsContentDir = path.resolve(__dirname, '../../packages/docs-content');
const vue2DistDir = path.resolve(__dirname, '../docs-vue2/dist');

const STATIC_ROUTES = [
  'components/button',
  'scenarios/button/basic',
  'scenarios/button/variants',
  'scenarios/button/disabled',
  'scenarios/toast/basic',
  'scenarios/dialog/basic',
  'scenarios/dialog/confirm',
  'scenarios/dialog/dismiss',
];

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function serveSiblingApp(req: any, res: any, next: () => void) {
  const url = (req.url || '/').split('?')[0];
  if (url === '/vue2' || url.startsWith('/vue2/')) {
    const rel = url.slice('/vue2'.length).replace(/^\/+/, '');
    const candidate = path.join(vue2DistDir, rel);
    const file =
      rel && fs.existsSync(candidate) && fs.statSync(candidate).isFile()
        ? candidate
        : path.join(vue2DistDir, 'index.html');
    if (fs.existsSync(file)) {
      const ext = path.extname(file).toLowerCase();
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
      res.end(fs.readFileSync(file));
      return;
    }
  }
  next();
}

const docsBaseRaw = (process.env.DOCS_BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '');
const docsBasePrefix = docsBaseRaw ? `/${docsBaseRaw}` : '';

export default defineConfig({
  base: `${docsBasePrefix}/svelte/`,
  plugins: [
    docsContentPlugin(docsContentDir),
    svelte(),
    {
      name: 'docs-svelte-spa-routes',
      configureServer(server) {
        server.middlewares.use(serveSiblingApp);
      },
      configurePreviewServer(server) {
        server.middlewares.use(serveSiblingApp);
      },
      closeBundle() {
        const distDir = path.resolve(__dirname, 'dist');
        const indexHtml = path.join(distDir, 'index.html');
        if (!fs.existsSync(indexHtml)) return;
        const html = fs.readFileSync(indexHtml, 'utf-8');
        for (const route of STATIC_ROUTES) {
          const targetDir = path.join(distDir, route);
          fs.mkdirSync(targetDir, { recursive: true });
          fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
        }
      },
    },
  ],
});
