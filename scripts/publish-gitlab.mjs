#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT_DIR = path.resolve(__dirname, '..');

export const PACKAGES = ['tokens', 'react', 'vue3', 'svelte', 'vue2', 'angular'];

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export function stripVersionPrefix(raw) {
  const trimmed = String(raw ?? '').trim().replace(/^v/, '');
  if (!SEMVER_RE.test(trimmed)) {
    throw new Error(`Invalid SemVer version: "${raw}"`);
  }
  return trimmed;
}

export function resolvePublishConfig({
  mode = 'dev',
  version = '',
  tag = '',
  baseVersion = '0.1.0',
  pipelineIid = process.env.CI_PIPELINE_IID || '',
  commitSha = process.env.CI_COMMIT_SHORT_SHA || process.env.CI_COMMIT_SHA || '',
  jobId = process.env.CI_JOB_ID || '',
} = {}) {
  if (mode !== 'dev' && mode !== 'prod') {
    throw new Error(`Unsupported publish mode "${mode}". Expected "dev" or "prod".`);
  }

  if (mode === 'prod') {
    if (!version) {
      throw new Error('Production publish requires --version, RELEASE_VERSION, or CI_COMMIT_TAG.');
    }
    return {
      version: stripVersionPrefix(version),
      distTag: tag || 'latest',
    };
  }

  const cleanBase = stripVersionPrefix(baseVersion).split('-')[0];
  const shortSha = (commitSha || 'local').slice(0, 7).toLowerCase().replace(/[^0-9a-z]/g, '') || 'local';
  const runId = String(pipelineIid || jobId || Date.now()).replace(/[^0-9A-Za-z-]/g, '');
  const resolved = version ? stripVersionPrefix(version) : `${cleanBase}-dev.${runId}.${shortSha}`;

  return {
    version: resolved,
    distTag: tag || 'dev',
  };
}

export function buildNpmrcContent({ registryUrl, token }) {
  if (!registryUrl) throw new Error('Missing GitLab npm registry URL.');
  if (!token) throw new Error('Missing GitLab npm auth token.');
  const normalized = registryUrl.endsWith('/') ? registryUrl : `${registryUrl}/`;
  const authPath = normalized.replace(/^https?:/, '');
  return `@komerce-design:registry=${normalized}\n${authPath}:_authToken=${token}\n`;
}

export async function createTempNpmrc({ registryUrl, token, tmpDir = os.tmpdir() }) {
  const filename = `komerce-gitlab-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.npmrc`;
  const npmrcPath = path.join(tmpDir, filename);
  const content = buildNpmrcContent({ registryUrl, token });
  await fs.writeFile(npmrcPath, content, { encoding: 'utf-8', mode: 0o600 });
  return {
    npmrcPath,
    cleanup: () => fs.rm(npmrcPath, { force: true }),
  };
}

export function parseArgs(argv) {
  const opts = {
    mode: 'dev',
    version: process.env.RELEASE_VERSION || process.env.CI_COMMIT_TAG || '',
    tag: '',
    registryUrl: '',
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--mode' && argv[i + 1]) opts.mode = argv[++i];
    else if (arg === '--version' && argv[i + 1]) opts.version = argv[++i];
    else if (arg === '--tag' && argv[i + 1]) opts.tag = argv[++i];
    else if (arg === '--registry' && argv[i + 1]) opts.registryUrl = argv[++i];
    else if (arg === '--dry-run') opts.dryRun = true;
  }
  return opts;
}

function defaultExecRunner(cmd, args, options) {
  return execFileSync(cmd, args, {
    ...options,
    stdio: 'inherit',
  });
}

export async function publishPackages({
  rootDir = DEFAULT_ROOT_DIR,
  mode = 'dev',
  version = '',
  tag = '',
  registryUrl = '',
  token = '',
  dryRun = false,
  pipelineIid = process.env.CI_PIPELINE_IID || '',
  commitSha = process.env.CI_COMMIT_SHORT_SHA || process.env.CI_COMMIT_SHA || '',
  jobId = process.env.CI_JOB_ID || '',
  execRunner = defaultExecRunner,
  tmpDir = os.tmpdir(),
} = {}) {
  const apiUrl = process.env.CI_API_V4_URL || 'https://gitlab.komerce.id/api/v4';
  const projectId = process.env.CI_PROJECT_ID || (dryRun ? '0' : '');
  const resolvedRegistry = registryUrl || (projectId ? `${apiUrl}/projects/${projectId}/packages/npm/` : '');
  const resolvedToken = token || process.env.CI_JOB_TOKEN || process.env.GITLAB_NPM_TOKEN || (dryRun ? 'dry-run-token' : '');

  if (!resolvedRegistry) {
    throw new Error('Missing CI_PROJECT_ID or --registry for GitLab npm Package Registry.');
  }
  if (!resolvedToken) {
    throw new Error('Missing CI_JOB_TOKEN or GITLAB_NPM_TOKEN for publishing.');
  }

  const licenseSrc = path.join(rootDir, 'LICENSE');
  const hasLicense = await fs.access(licenseSrc).then(() => true).catch(() => false);
  const { npmrcPath, cleanup } = await createTempNpmrc({
    registryUrl: resolvedRegistry,
    token: resolvedToken,
    tmpDir,
  });

  const resolvedRunId = pipelineIid || jobId || String(Date.now());
  const published = [];
  try {
    for (const pkg of PACKAGES) {
      const pkgDir = path.join(rootDir, 'library', pkg);
      const pkgJsonPath = path.join(pkgDir, 'package.json');
      const originalRaw = await fs.readFile(pkgJsonPath, 'utf-8');
      const pkgLicense = path.join(pkgDir, 'LICENSE');

      try {
        const parsed = JSON.parse(originalRaw);
        const target = resolvePublishConfig({
          mode,
          version,
          tag,
          baseVersion: parsed.version || '0.1.0',
          pipelineIid: resolvedRunId,
          commitSha,
          jobId,
        });

        parsed.version = target.version;
        await fs.writeFile(pkgJsonPath, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');
        if (hasLicense) await fs.copyFile(licenseSrc, pkgLicense);

        const pnpmArgs = ['publish', '--no-git-checks', '--tag', target.distTag];
        if (dryRun) pnpmArgs.push('--dry-run');

        execRunner('pnpm', pnpmArgs, {
          cwd: pkgDir,
          env: {
            ...process.env,
            NPM_CONFIG_USERCONFIG: npmrcPath,
            npm_config_userconfig: npmrcPath,
          },
        });

        published.push({ name: parsed.name, version: target.version, distTag: target.distTag });
        console.log(`[publish-gitlab] ${dryRun ? '[dry-run] ' : ''}Published ${parsed.name}@${target.version} (tag: ${target.distTag})`);
      } finally {
        await fs.writeFile(pkgJsonPath, originalRaw, 'utf-8');
        await fs.rm(pkgLicense, { force: true });
      }
    }
  } finally {
    await cleanup();
  }

  return published;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const opts = parseArgs(process.argv.slice(2));
  publishPackages(opts).catch((err) => {
    console.error('[publish-gitlab] Error:', err?.message || err);
    process.exit(1);
  });
}
