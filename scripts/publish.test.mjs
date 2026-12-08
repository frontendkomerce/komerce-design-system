import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  PACKAGES,
  buildNpmrcContent,
  createTempNpmrc,
  parseArgs,
  publishPackages,
  resolveAuth,
  resolveRelease,
  stripVersionPrefix,
} from './publish.mjs';

test('stripVersionPrefix normalizes v-prefixed SemVer and rejects invalid versions', () => {
  assert.equal(stripVersionPrefix('v0.2.0'), '0.2.0');
  assert.equal(stripVersionPrefix('1.0.0-rc.1'), '1.0.0-rc.1');
  assert.throws(() => stripVersionPrefix('not-a-version'), /Invalid SemVer/);
});

test('resolveRelease requires a version and keeps prereleases off latest', () => {
  assert.deepEqual(resolveRelease({ version: 'v0.2.0' }), { version: '0.2.0', distTag: 'latest' });
  assert.deepEqual(resolveRelease({ version: 'v1.0.0-rc.1' }), { version: '1.0.0-rc.1', distTag: 'next' });
  assert.deepEqual(resolveRelease({ version: '1.0.0-rc.1', tag: 'beta' }), { version: '1.0.0-rc.1', distTag: 'beta' });
  assert.throws(() => resolveRelease({}), /requires --version/);
});

test('resolveAuth prefers NPM_TOKEN, falls back to GitHub OIDC, and refuses to publish without either', () => {
  assert.deepEqual(resolveAuth({ env: { NPM_TOKEN: 't', ACTIONS_ID_TOKEN_REQUEST_URL: 'https://gh' } }), { kind: 'token', token: 't' });
  assert.deepEqual(resolveAuth({ env: { ACTIONS_ID_TOKEN_REQUEST_URL: 'https://gh' } }), { kind: 'oidc' });
  assert.deepEqual(resolveAuth({ dryRun: true, env: {} }), { kind: 'none' });
  assert.throws(() => resolveAuth({ env: {} }), /No npm credentials/);
});

test('parseArgs takes the version from a GitHub tag ref and rejects unknown flags', () => {
  assert.equal(parseArgs([], { GITHUB_REF_TYPE: 'tag', GITHUB_REF_NAME: 'v1.2.3' }).version, 'v1.2.3');
  assert.equal(parseArgs([], { GITHUB_REF_TYPE: 'branch', GITHUB_REF_NAME: 'main' }).version, '');
  assert.deepEqual(parseArgs(['--version', 'v2.0.0', '--tag', 'next', '--dry-run'], {}), { version: 'v2.0.0', tag: 'next', dryRun: true });
  assert.throws(() => parseArgs(['--target', 'gitlab'], {}), /Unknown argument "--target"/);
});

test('createTempNpmrc writes an npmjs.com token inside tmpDir and removes it on cleanup', async () => {
  assert.equal(buildNpmrcContent({ token: 'secret-token' }), 'registry=https://registry.npmjs.org/\n//registry.npmjs.org/:_authToken=secret-token\n');

  const { npmrcPath, cleanup } = await createTempNpmrc({ token: 'secret-token' });
  assert.ok(npmrcPath.startsWith(os.tmpdir()));
  assert.ok((await fs.stat(npmrcPath)).isFile());

  await cleanup();
  await assert.rejects(() => fs.stat(npmrcPath));
});

async function makeLibrary() {
  const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'komerce-publish-test-'));
  await fs.writeFile(path.join(rootDir, 'LICENSE'), 'MIT\n', 'utf-8');
  const originals = new Map(PACKAGES.map((pkg) => [pkg, JSON.stringify({ name: `@km-design-system/${pkg}`, version: '0.1.0' }, null, 2) + '\n']));
  await Promise.all(
    PACKAGES.map(async (pkg) => {
      const dir = path.join(rootDir, 'library', pkg);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, 'package.json'), originals.get(pkg), 'utf-8');
    }),
  );
  return { rootDir, originals };
}

test('publishPackages restores package.json and cleans up the temp .npmrc even when a mid-loop publish fails', async () => {
  const { rootDir, originals } = await makeLibrary();
  try {
    let calls = 0;
    let capturedNpmrcPath = '';
    await assert.rejects(
      () =>
        publishPackages({
          rootDir,
          version: 'v1.0.0',
          token: 'npm-token',
          tmpDir: rootDir,
          isPublished: () => false,
          execRunner: (_cmd, _args, options) => {
            calls++;
            capturedNpmrcPath = options.env.NPM_CONFIG_USERCONFIG;
            if (calls === 4) throw new Error('Simulated registry failure');
          },
        }),
      /Simulated registry failure/,
    );

    assert.equal(calls, 4);
    assert.ok(capturedNpmrcPath.startsWith(rootDir));
    await assert.rejects(() => fs.stat(capturedNpmrcPath));
    await Promise.all(
      PACKAGES.map(async (pkg) => {
        const pkgDir = path.join(rootDir, 'library', pkg);
        assert.equal(await fs.readFile(path.join(pkgDir, 'package.json'), 'utf-8'), originals.get(pkg));
        await assert.rejects(() => fs.stat(path.join(pkgDir, 'LICENSE')));
      }),
    );
  } finally {
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});

test('publishPackages publishes public releases with npm and skips versions already on npmjs.com', async () => {
  const { rootDir } = await makeLibrary();
  try {
    const calls = [];
    const published = await publishPackages({
      rootDir,
      version: 'v1.2.3',
      env: { NPM_TOKEN: 'npm-token' },
      tmpDir: rootDir,
      isPublished: (name, version) => name === '@km-design-system/tokens' && version === '1.2.3',
      execRunner: (cmd, args, options) => {
        const pkgJson = JSON.parse(readFileSync(path.join(options.cwd, 'package.json'), 'utf-8'));
        calls.push({ cmd, cwd: path.basename(options.cwd), args, version: pkgJson.version, npmrc: readFileSync(options.env.NPM_CONFIG_USERCONFIG, 'utf-8') });
      },
    });

    assert.deepEqual(calls.map((c) => c.cwd), PACKAGES.filter((p) => p !== 'tokens'));
    for (const c of calls) {
      assert.equal(c.cmd, 'npm');
      assert.deepEqual(c.args, ['publish', '--access', 'public', '--tag', 'latest', '--registry', 'https://registry.npmjs.org/']);
      assert.equal(c.version, '1.2.3');
      assert.match(c.npmrc, /:_authToken=npm-token\n$/);
    }
    assert.deepEqual(published[0], { name: '@km-design-system/tokens', version: '1.2.3', distTag: 'latest', skipped: true });
    assert.equal(published.filter((p) => !p.skipped).length, PACKAGES.length - 1);
  } finally {
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});

test('publishPackages under GitHub OIDC writes no .npmrc and leaves auth to the npm CLI', async () => {
  const { rootDir } = await makeLibrary();
  try {
    const envs = [];
    const env = { ACTIONS_ID_TOKEN_REQUEST_URL: 'https://gh.example/token' };
    await publishPackages({
      rootDir,
      version: 'v1.2.3',
      env,
      tmpDir: rootDir,
      isPublished: () => false,
      execRunner: (_cmd, _args, options) => envs.push(options.env),
    });

    assert.equal(envs.length, PACKAGES.length);
    for (const e of envs) {
      assert.equal(e, env);
      assert.equal(e.NPM_CONFIG_USERCONFIG, undefined);
    }
    assert.deepEqual((await fs.readdir(rootDir)).filter((f) => f.endsWith('.npmrc')), []);
  } finally {
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});

test('publishPackages --dry-run needs no credentials and does not query the registry', async () => {
  const { rootDir } = await makeLibrary();
  try {
    const args = [];
    await publishPackages({
      rootDir,
      version: 'v1.2.3',
      dryRun: true,
      env: {},
      isPublished: () => assert.fail('dry run must not query the registry'),
      execRunner: (_cmd, a) => args.push(a),
    });
    assert.equal(args.length, PACKAGES.length);
    assert.ok(args.every((a) => a.at(-1) === '--dry-run'));
  } finally {
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});
