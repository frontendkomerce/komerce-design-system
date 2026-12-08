import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');
const raw = (process.env.DOCS_BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '');
const baseHref = raw ? `/${raw}/angular/` : '/angular/';

const res = spawnSync('pnpm', ['exec', 'ng', 'build', '--base-href', baseHref], {
  cwd: appRoot,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (res.status !== 0) {
  process.exit(res.status ?? 1);
}
