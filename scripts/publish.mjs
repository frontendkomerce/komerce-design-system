#!/usr/bin/env node
/**
 * Publishes the six library/* packages to npmjs.com as one release.
 *
 *   node scripts/publish.mjs --version v1.2.3 [--tag next] [--dry-run]
 *
 * Auth: inside GitHub Actions with `id-token: write`, the npm CLI exchanges an OIDC token itself
 * (npm trusted publishing, npm >= 11.5.1). NPM_TOKEN is the fallback for the very first publish,
 * before a trusted publisher can be configured on the package.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT_DIR = path.resolve(__dirname, '..');

export const PACKAGES = ['tokens', 'react', 'vue3', 'svelte', 'vue2', 'angular'];
export const NPM_REGISTRY_URL = 'https://registry.npmjs.org/';

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export function stripVersionPrefix(raw) {
  const trimmed = String(raw ?? '').trim().replace(/^v/, '');
  if (!SEMVER_RE.test(trimmed)) {
    throw new Error(`Invalid SemVer version: "${raw}"`);
  }
  return trimmed;
}

/** The release version and its dist-tag; a prerelease never takes `latest` unless asked to. */
export function resolveRelease({ version = '', tag = '' } = {}) {
  if (!version) {
    throw new Error('Publishing requires --version, RELEASE_VERSION, or a v* tag (GITHUB_REF_NAME).');
  }
  const resolved = stripVersionPrefix(version);
  return { version: resolved, distTag: tag || (resolved.includes('-') ? 'next' : 'latest') };
}

/**
 * How npm authenticates: a token written to a temporary .npmrc, or the GitHub Actions OIDC
 * exchange that the npm CLI performs on its own.
 */
export function resolveAuth({ token = '', dryRun = false, env = process.env } = {}) {
  const resolvedToken = token || env.NPM_TOKEN || '';
  if (resolvedToken) return { kind: 'token', token: resolvedToken };
  if (env.ACTIONS_ID_TOKEN_REQUEST_URL) return { kind: 'oidc' };
  if (dryRun) return { kind: 'none' };
  throw new Error('No npm credentials: run in GitHub Actions with `id-token: write` (trusted publishing) or set NPM_TOKEN.');
}

export function buildNpmrcContent({ registryUrl = NPM_REGISTRY_URL, token }) {
  if (!token) throw new Error('Missing npm auth token.');
  const normalized = registryUrl.endsWith('/') ? registryUrl : `${registryUrl}/`;
  const authPath = normalized.replace(/^https?:/, '');
  return `registry=${normalized}\n${authPath}:_authToken=${token}\n`;
}

export async function createTempNpmrc({ token, tmpDir = os.tmpdir() }) {
  const filename = `komerce-publish-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.npmrc`;
  const npmrcPath = path.join(tmpDir, filename);
  await fs.writeFile(npmrcPath, buildNpmrcContent({ token }), { encoding: 'utf-8', mode: 0o600 });
  return {
    npmrcPath,
    cleanup: () => fs.rm(npmrcPath, { force: true }),
  };
}

export function parseArgs(argv, env = process.env) {
  const opts = {
    version: env.RELEASE_VERSION || (env.GITHUB_REF_TYPE === 'tag' ? env.GITHUB_REF_NAME : '') || '',
    tag: '',
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--version' && argv[i + 1]) opts.version = argv[++i];
    else if (arg === '--tag' && argv[i + 1]) opts.tag = argv[++i];
    else if (arg === '--dry-run') opts.dryRun = true;
    else throw new Error(`Unknown argument "${arg}".`);
  }
  return opts;
}

function defaultExecRunner(cmd, args, options) {
  return execFileSync(cmd, args, {
    ...options,
    stdio: 'inherit',
  });
}

/** True when `name@version` already exists on npmjs.com. */
function defaultIsPublished(name, version, options) {
  try {
    const out = execFileSync('npm', ['view', `${name}@${version}`, 'version', '--registry', NPM_REGISTRY_URL], {
      ...options,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return String(out).trim() === version;
  } catch {
    return false;
  }
}

export async function publishPackages({
  rootDir = DEFAULT_ROOT_DIR,
  version = '',
  tag = '',
  token = '',
  dryRun = false,
  execRunner = defaultExecRunner,
  isPublished = defaultIsPublished,
  tmpDir = os.tmpdir(),
  env = process.env,
} = {}) {
  const release = resolveRelease({ version, tag });
  const auth = resolveAuth({ token, dryRun, env });

  const licenseSrc = path.join(rootDir, 'LICENSE');
  const hasLicense = await fs.access(licenseSrc).then(() => true).catch(() => false);
  const npmrc = auth.kind === 'token' ? await createTempNpmrc({ token: auth.token, tmpDir }) : null;
  const npmEnv = npmrc ? { ...env, NPM_CONFIG_USERCONFIG: npmrc.npmrcPath, npm_config_userconfig: npmrc.npmrcPath } : env;

  const published = [];
  try {
    // Sequential on purpose: each package.json is rewritten, published, then restored before the next.
    /* oxlint-disable no-await-in-loop */
    for (const pkg of PACKAGES) {
      const pkgDir = path.join(rootDir, 'library', pkg);
      const pkgJsonPath = path.join(pkgDir, 'package.json');
      const originalRaw = await fs.readFile(pkgJsonPath, 'utf-8');
      const pkgLicense = path.join(pkgDir, 'LICENSE');

      try {
        const parsed = JSON.parse(originalRaw);
        // A release re-run after a partial failure skips what already went out.
        if (!dryRun && isPublished(parsed.name, release.version, { cwd: pkgDir, env: npmEnv })) {
          console.log(`[publish] ${parsed.name}@${release.version} is already published, skipping`);
          published.push({ name: parsed.name, ...release, skipped: true });
          continue;
        }

        parsed.version = release.version;
        await fs.writeFile(pkgJsonPath, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');
        if (hasLicense) await fs.copyFile(licenseSrc, pkgLicense);

        const npmArgs = ['publish', '--access', 'public', '--tag', release.distTag, '--registry', NPM_REGISTRY_URL];
        if (dryRun) npmArgs.push('--dry-run');

        execRunner('npm', npmArgs, { cwd: pkgDir, env: npmEnv });

        published.push({ name: parsed.name, ...release });
        console.log(`[publish] ${dryRun ? '[dry-run] ' : ''}Published ${parsed.name}@${release.version} (tag: ${release.distTag}, auth: ${auth.kind})`);
      } finally {
        await fs.writeFile(pkgJsonPath, originalRaw, 'utf-8');
        await fs.rm(pkgLicense, { force: true });
      }
    }
    /* oxlint-enable no-await-in-loop */
  } finally {
    await npmrc?.cleanup();
  }

  return published;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    await publishPackages(opts);
  } catch (err) {
    console.error('[publish] Error:', err?.message || err);
    process.exit(1);
  }
}
