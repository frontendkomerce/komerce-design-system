import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  cleanupGitlabPackages,
  isDevPackageVersion,
  selectPackagesToDelete,
} from './cleanup-gitlab-packages.mjs';
import {
  NPM_REGISTRY_URL,
  PACKAGES,
  buildNpmrcContent,
  createTempNpmrc,
  parseArgs,
  publishPackages,
  resolvePublishConfig,
  resolvePublishTarget,
  stripVersionPrefix,
} from './publish.mjs';

test('stripVersionPrefix normalizes v-prefixed SemVer and rejects invalid versions', () => {
  assert.equal(stripVersionPrefix('v0.2.0'), '0.2.0');
  assert.equal(stripVersionPrefix('0.2.0-dev.12.abc1234'), '0.2.0-dev.12.abc1234');
  assert.throws(() => stripVersionPrefix('not-a-version'), /Invalid SemVer/);
});

test('resolvePublishConfig generates unique dev versions and strips v for prod', () => {
  const dev1 = resolvePublishConfig({
    mode: 'dev',
    baseVersion: '0.1.0',
    pipelineIid: '42',
    commitSha: 'a1b2c3d4e5',
  });
  const dev2 = resolvePublishConfig({
    mode: 'dev',
    baseVersion: '0.1.0',
    pipelineIid: '43',
    commitSha: 'a1b2c3d4e5',
  });
  assert.equal(dev1.version, '0.1.0-dev.42.a1b2c3d');
  assert.equal(dev1.distTag, 'dev');
  assert.notEqual(dev1.version, dev2.version);

  const prod = resolvePublishConfig({
    mode: 'prod',
    version: 'v0.2.0',
  });
  assert.equal(prod.version, '0.2.0');
  assert.equal(prod.distTag, 'latest');
});

test('createTempNpmrc writes inside os.tmpdir and removes file on cleanup', async () => {
  const content = buildNpmrcContent({
    registryUrl: 'https://gitlab.komerce.id/api/v4/projects/123/packages/npm',
    token: 'secret-token',
  });
  assert.match(content, /@komerce-design:registry=https:\/\/gitlab\.komerce\.id\/api\/v4\/projects\/123\/packages\/npm\//);
  assert.match(content, /\/\/gitlab\.komerce\.id\/api\/v4\/projects\/123\/packages\/npm\/:_authToken=secret-token/);

  const { npmrcPath, cleanup } = await createTempNpmrc({
    registryUrl: 'https://gitlab.komerce.id/api/v4/projects/123/packages/npm/',
    token: 'secret-token',
  });
  assert.ok(npmrcPath.startsWith(os.tmpdir()));
  const stat = await fs.stat(npmrcPath);
  assert.ok(stat.isFile());

  await cleanup();
  await assert.rejects(() => fs.stat(npmrcPath));
});

test('publishPackages restores package.json and cleans up temp .npmrc even when mid-loop publish fails', async () => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'komerce-publish-test-'));
  try {
    await fs.writeFile(path.join(tmpRoot, 'LICENSE'), 'MIT\n', 'utf-8');
    const originals = new Map();
    for (const pkg of PACKAGES) {
      const dir = path.join(tmpRoot, 'library', pkg);
      await fs.mkdir(dir, { recursive: true });
      const raw = JSON.stringify({ name: `@komerce-design/${pkg}`, version: '0.1.0' }, null, 2) + '\n';
      originals.set(pkg, raw);
      await fs.writeFile(path.join(dir, 'package.json'), raw, 'utf-8');
    }

    let calls = 0;
    let capturedNpmrcPath = '';
    await assert.rejects(
      () =>
        publishPackages({
          rootDir: tmpRoot,
          mode: 'dev',
          registryUrl: 'https://gitlab.komerce.id/api/v4/projects/99/packages/npm/',
          token: 'job-token',
          pipelineIid: '7',
          commitSha: 'deadbeef',
          tmpDir: tmpRoot,
          execRunner: (_cmd, _args, options) => {
            calls++;
            capturedNpmrcPath = options.env.NPM_CONFIG_USERCONFIG;
            if (calls === 4) throw new Error('Simulated registry failure');
          },
        }),
      /Simulated registry failure/,
    );

    assert.equal(calls, 4);
    assert.ok(capturedNpmrcPath.startsWith(tmpRoot));
    await assert.rejects(() => fs.stat(capturedNpmrcPath));

    for (const pkg of PACKAGES) {
      const pkgDir = path.join(tmpRoot, 'library', pkg);
      const after = await fs.readFile(path.join(pkgDir, 'package.json'), 'utf-8');
      assert.equal(after, originals.get(pkg));
      await assert.rejects(() => fs.stat(path.join(pkgDir, 'LICENSE')));
    }
  } finally {
    await fs.rm(tmpRoot, { recursive: true, force: true });
  }
});

async function makeLibrary() {
  const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'komerce-publish-test-'));
  for (const pkg of PACKAGES) {
    const dir = path.join(rootDir, 'library', pkg);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'package.json'), JSON.stringify({ name: `@komerce-design/${pkg}`, version: '0.1.0' }, null, 2) + '\n', 'utf-8');
  }
  return rootDir;
}

test('resolvePublishTarget: npm is release-only, public, and needs NPM_TOKEN; gitlab keeps CI defaults', () => {
  assert.deepEqual(resolvePublishTarget({ target: 'npm', mode: 'prod', env: { NPM_TOKEN: 't' } }), {
    registryUrl: NPM_REGISTRY_URL,
    token: 't',
    publishArgs: ['--access', 'public'],
  });
  assert.throws(() => resolvePublishTarget({ target: 'npm', mode: 'dev', env: { NPM_TOKEN: 't' } }), /releases only/);
  assert.throws(() => resolvePublishTarget({ target: 'npm', mode: 'prod', env: {} }), /Missing NPM_TOKEN/);
  assert.throws(() => resolvePublishTarget({ target: 'github', env: {} }), /Unsupported publish target/);

  const gitlab = resolvePublishTarget({ target: 'gitlab', env: { CI_API_V4_URL: 'https://gl.example/api/v4', CI_PROJECT_ID: '42', CI_JOB_TOKEN: 'job' } });
  assert.equal(gitlab.registryUrl, 'https://gl.example/api/v4/projects/42/packages/npm/');
  assert.equal(gitlab.token, 'job');
  assert.deepEqual(gitlab.publishArgs, []);
  assert.throws(() => resolvePublishTarget({ target: 'gitlab', env: { CI_JOB_TOKEN: 'job' } }), /CI_PROJECT_ID/);
});

test('parseArgs reads --target and defaults to gitlab', () => {
  assert.equal(parseArgs([]).target, 'gitlab');
  assert.equal(parseArgs(['--target', 'npm', '--mode', 'prod', '--version', 'v1.2.3']).target, 'npm');
});

test('publishPackages to npm publishes public releases and skips versions already in the registry on re-run', async () => {
  const rootDir = await makeLibrary();
  try {
    const calls = [];
    const published = await publishPackages({
      rootDir,
      target: 'npm',
      mode: 'prod',
      version: 'v1.2.3',
      env: { NPM_TOKEN: 'npm-token' },
      tmpDir: rootDir,
      isPublished: (name, version) => name === '@komerce-design/tokens' && version === '1.2.3',
      execRunner: (_cmd, args, options) => {
        calls.push({ cwd: path.basename(options.cwd), args, npmrc: readFileSync(options.env.NPM_CONFIG_USERCONFIG, 'utf-8') });
      },
    });

    assert.deepEqual(calls.map((c) => c.cwd), PACKAGES.filter((p) => p !== 'tokens'));
    for (const c of calls) {
      assert.deepEqual(c.args, ['publish', '--no-git-checks', '--tag', 'latest', '--access', 'public']);
      assert.match(c.npmrc, /^@komerce-design:registry=https:\/\/registry\.npmjs\.org\/\n\/\/registry\.npmjs\.org\/:_authToken=npm-token\n$/);
    }
    assert.deepEqual(published[0], { name: '@komerce-design/tokens', version: '1.2.3', distTag: 'latest', skipped: true });
    assert.equal(published.filter((p) => !p.skipped).length, PACKAGES.length - 1);
  } finally {
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});

test('selectPackagesToDelete keeps N newest dev versions per package and ignores stable versions', () => {
  assert.equal(isDevPackageVersion('0.1.0-dev.10.abc'), true);
  assert.equal(isDevPackageVersion('0.1.0'), false);

  const items = [
    { id: 1, name: '@komerce-design/react', version: '0.1.0' },
    { id: 2, name: '@komerce-design/react', version: '0.1.0-dev.2.aaa' },
    { id: 3, name: '@komerce-design/react', version: '0.1.0-dev.10.bbb' },
    { id: 4, name: '@komerce-design/react', version: '0.1.0-dev.9.ccc' },
    { id: 5, name: '@komerce-design/react', version: '0.1.0-dev.12.ddd' },
    { id: 6, name: '@komerce-design/tokens', version: '0.1.0-dev.1.aaa' },
  ];

  const toDelete = selectPackagesToDelete(items, 2);
  assert.deepEqual(
    toDelete.map((p) => p.id),
    [4, 2],
  );
  assert.ok(!toDelete.some((p) => p.id === 1));
});

test('cleanupGitlabPackages skips gracefully without token and deletes only excess dev versions with mock API', async () => {
  const skipped = await cleanupGitlabPackages({ token: '' });
  assert.equal(skipped.skipped, true);
  assert.deepEqual(skipped.deleted, []);

  const calls = [];
  const mockFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET' });
    if (!init.method || init.method === 'GET') {
      return {
        ok: true,
        json: async () => [
          { id: 10, name: '@komerce-design/react', version: '0.1.0' },
          { id: 11, name: '@komerce-design/react', version: '0.1.0-dev.1.aaa' },
          { id: 12, name: '@komerce-design/react', version: '0.1.0-dev.2.bbb' },
          { id: 13, name: '@komerce-design/react', version: '0.1.0-dev.3.ccc' },
          { id: 14, name: 'other-scope/pkg', version: '0.1.0-dev.1.ddd' },
        ],
      };
    }
    return { ok: true, status: 204, statusText: 'No Content' };
  };

  const res = await cleanupGitlabPackages({
    apiV4Url: 'https://gitlab.komerce.id/api/v4',
    projectId: '42',
    token: 'cleanup-token',
    keepCount: 2,
    fetchImpl: mockFetch,
  });

  assert.equal(res.skipped, false);
  assert.deepEqual(res.deleted.map((d) => d.id), [11]);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].method, 'DELETE');
  assert.match(calls[1].url, /\/packages\/11$/);
});
