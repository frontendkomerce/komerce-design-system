#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const PACKAGES = ['tokens', 'react', 'vue3', 'svelte', 'vue2', 'angular'];

function parseArgs(argv) {
  const opts = { outDir: path.resolve(rootDir, 'dist-release'), version: '' };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out-dir' && argv[i + 1]) opts.outDir = path.resolve(argv[++i]);
    if (argv[i] === '--version' && argv[i + 1]) opts.version = argv[++i].replace(/^v/, '');
  }
  if (!opts.version && process.env.RELEASE_VERSION) {
    opts.version = process.env.RELEASE_VERSION.replace(/^v/, '');
  }
  if (!opts.version && process.env.GITHUB_REF_NAME?.startsWith('v')) {
    opts.version = process.env.GITHUB_REF_NAME.slice(1);
  }
  return opts;
}

async function packRelease() {
  const { outDir, version } = parseArgs(process.argv.slice(2));
  await fs.mkdir(outDir, { recursive: true });
  const licenseSrc = path.join(rootDir, 'LICENSE');
  const hasLicense = await fs.access(licenseSrc).then(() => true).catch(() => false);

  const tarballs = [];
  for (const pkg of PACKAGES) {
    const pkgDir = path.join(rootDir, 'library', pkg);
    const pkgJsonPath = path.join(pkgDir, 'package.json');
    const originalRaw = await fs.readFile(pkgJsonPath, 'utf-8');
    const pkgLicense = path.join(pkgDir, 'LICENSE');

    try {
      if (version) {
        const parsed = JSON.parse(originalRaw);
        parsed.version = version;
        await fs.writeFile(pkgJsonPath, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');
      }
      if (hasLicense) await fs.copyFile(licenseSrc, pkgLicense);

      const out = execFileSync('pnpm', ['pack', '--pack-destination', outDir], {
        cwd: pkgDir,
        encoding: 'utf-8',
      }).trim();
      const tarballPath = out.split('\n').pop()?.trim();
      if (tarballPath) tarballs.push(tarballPath);
      console.log(`[pack-release] Packed @komerce-design/${pkg} -> ${path.basename(tarballPath || '')}`);
    } finally {
      await fs.writeFile(pkgJsonPath, originalRaw, 'utf-8');
      await fs.rm(pkgLicense, { force: true });
    }
  }
  return tarballs;
}

packRelease().catch((err) => {
  console.error('[pack-release] Error:', err);
  process.exit(1);
});
