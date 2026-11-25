import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const FRAMEWORKS = ['react', 'vue3', 'vue2', 'svelte', 'angular'];
const strictAll = process.argv.includes('--strict') || process.env.REQUIRE_ALL_DOCS_APPS === '1';

function runStep(label, cwd) {
  console.log(`[docs-serve] Building ${label}...`);
  const res = spawnSync('pnpm', ['--dir', cwd, 'build'], {
    cwd: repoRoot,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    console.error(`[docs-serve] Failed building ${label} (exit ${res.status ?? 1})`);
    process.exit(res.status ?? 1);
  }
}

runStep('@komerce-design/docs-content', path.join(repoRoot, 'packages/docs-content'));

let builtApps = 0;
for (const fw of FRAMEWORKS) {
  const appDir = path.join(repoRoot, 'apps', `docs-${fw}`);
  const pkgJson = path.join(appDir, 'package.json');
  if (!fs.existsSync(pkgJson)) {
    if (strictAll) {
      console.error(`[docs-serve] Missing required app directory: apps/docs-${fw}`);
      process.exit(1);
    }
    console.log(`[docs-serve] Skipping apps/docs-${fw} (not present in this worktree)`);
    continue;
  }
  runStep(`apps/docs-${fw}`, appDir);
  builtApps += 1;
}

console.log(`[docs-serve] build:all completed (content + ${builtApps} framework app(s)).`);
