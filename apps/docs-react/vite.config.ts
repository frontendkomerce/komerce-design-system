import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { docsContentPlugin } from './vite-plugin-docs-content';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsContentDir = path.resolve(__dirname, '../../packages/docs-content');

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

const docsBaseRaw = (process.env.DOCS_BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '');
const docsBasePrefix = docsBaseRaw ? `/${docsBaseRaw}` : '';

export default defineConfig({
  base: `${docsBasePrefix}/react/`,
  plugins: [
    docsContentPlugin(docsContentDir),
    react(),
    {
      name: 'docs-react-spa-routes',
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
