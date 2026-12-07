import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildDocsContent, compileMarkdownToBlocks, parseFrontMatter } from './build.mjs';
import { verifyComponentBehaviors } from './check-behaviors.mjs';
import { FRAMEWORKS, extractPropsFromDistTypes, generateAndCheckComponentApi } from './generate-api.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, '..');

test('parseFrontMatter extracts title, family, apg, and numeric order', () => {
  const { meta, body } = parseFrontMatter(
    '---\ntitle: Button\nfamily: Tindakan\napg: https://www.w3.org/WAI/ARIA/apg/patterns/button/\norder: 1\n---\n\n# Judul\n'
  );
  assert.equal(meta.title, 'Button');
  assert.equal(meta.family, 'Tindakan');
  assert.equal(meta.apg, 'https://www.w3.org/WAI/ARIA/apg/patterns/button/');
  assert.equal(meta.order, 1);
  assert.equal(body.trim(), '# Judul');
});

test('compileMarkdownToBlocks fails on unknown directive', () => {
  assert.throws(
    () => compileMarkdownToBlocks('# Halo\n\n::unknownDirective{foo="bar"}\n', { pkgRoot }),
    /Unknown directive "::unknownDirective"/
  );
});

test('compileMarkdownToBlocks fails when api JSON is missing', () => {
  const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-content-missing-api-'));
  try {
    assert.throws(
      () => compileMarkdownToBlocks('::api{component="NonExistentComponent"}\n', { pkgRoot, distDir: tmpDist }),
      /Missing API JSON file/
    );
  } finally {
    fs.rmSync(tmpDist, { recursive: true, force: true });
  }
});

test('generateAndCheckComponentApi fails when hand-written description refers to non-existent prop', () => {
  const validDesc = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'content', 'api', 'Button.json'), 'utf-8'));
  assert.throws(
    () =>
      generateAndCheckComponentApi('Button', {
        pkgRoot,
        checkOnly: true,
        descriptions: { ...validDesc, ghostPropThatDoesNotExist: 'Prop karangan' },
      }),
    /refers to a prop that does not exist/
  );
});

test('generateAndCheckComponentApi fails when a public prop has no description', () => {
  const validDesc = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'content', 'api', 'Button.json'), 'utf-8'));
  const incomplete = { ...validDesc };
  delete incomplete.variant;
  assert.throws(
    () =>
      generateAndCheckComponentApi('Button', {
        pkgRoot,
        checkOnly: true,
        descriptions: incomplete,
      }),
    /Public prop "Button\.variant" .* has no description/
  );
});

test('buildDocsContent produces index.json, components/button.json, and api/<fw>/Button.json', () => {
  const { indexEntries } = buildDocsContent({ pkgRoot, quiet: true });
  assert.ok(indexEntries.length >= 1);
  const buttonEntry = indexEntries.find((e) => e.slug === 'button');
  assert.ok(buttonEntry);
  assert.equal(buttonEntry.title, 'Button');
  assert.equal(buttonEntry.family, 'Tindakan');

  const compDoc = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'dist', 'components', 'button.json'), 'utf-8'));
  assert.equal(compDoc.slug, 'button');
  const scenarioIds = compDoc.blocks.filter((b) => b.type === 'scenario').map((b) => b.id);
  assert.deepEqual(scenarioIds, [
    'button/basic',
    'button/variants',
    'button/disabled',
    'toast/basic',
    'dialog/basic',
  ]);
  assert.ok(compDoc.blocks.some((b) => b.type === 'api' && b.component === 'Button'));
  assert.ok(compDoc.blocks.some((b) => b.type === 'keyboard' && b.component === 'button'));
  assert.ok(compDoc.blocks.some((b) => b.type === 'status' && b.component === 'button'));
});

test('verifyComponentBehaviors fails on unmatched test title or failed status, passes when all pass', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-behavior-check-'));
  try {
    const fakeE2e = path.join(tmpDir, 'button.e2e.ts');
    fs.writeFileSync(
      fakeE2e,
      `import { test } from '@playwright/test';\ntest('Contoh test lulus', async () => {});\n`,
      'utf-8'
    );
    const badBehavior = path.join(tmpDir, 'bad-button.json');
    fs.writeFileSync(
      badBehavior,
      JSON.stringify([{ keys: 'Enter', description: 'Klik', test: 'Judul test tidak ada' }]),
      'utf-8'
    );
    assert.throws(
      () => verifyComponentBehaviors('button', { behaviorPath: badBehavior, e2ePath: fakeE2e }),
      /not found in e2e\/button\.e2e\.ts/
    );

    const goodBehavior = path.join(tmpDir, 'good-button.json');
    fs.writeFileSync(
      goodBehavior,
      JSON.stringify([{ keys: 'Enter', description: 'Klik', test: 'Contoh test lulus' }]),
      'utf-8'
    );
    const statusDir = path.join(tmpDir, 'status');
    fs.mkdirSync(statusDir, { recursive: true });
    fs.writeFileSync(
      path.join(statusDir, 'vue2.json'),
      JSON.stringify({ button: { 'Contoh test lulus': 'failed' } }),
      'utf-8'
    );
    assert.throws(
      () =>
        verifyComponentBehaviors('button', {
          behaviorPath: goodBehavior,
          e2ePath: fakeE2e,
          statusDir,
          frameworks: ['vue2'],
        }),
      /must pass, but got "failed"/
    );

    fs.writeFileSync(
      path.join(statusDir, 'vue2.json'),
      JSON.stringify({ button: { 'Contoh test lulus': 'passed' } }),
      'utf-8'
    );
    const res = verifyComponentBehaviors('button', {
      behaviorPath: goodBehavior,
      e2ePath: fakeE2e,
      statusDir,
      frameworks: ['vue2'],
    });
    assert.equal(res.count, 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('extractPropsFromDistTypes leaves out props marked @internal', () => {
  const libraryDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kd-api-internal-'));
  try {
    const distDir = path.join(libraryDir, 'react', 'dist');
    fs.mkdirSync(distDir, { recursive: true });
    fs.writeFileSync(
      path.join(distDir, 'Demo.d.ts'),
      'export interface DemoProps {\n  /** Visible text. */ label?: string;\n  /** @internal */ snapshot?: object;\n  /**\n   * Filled by the controller.\n   * @internal\n   */\n  setState?: () => void;\n}\n'
    );
    const names = extractPropsFromDistTypes(libraryDir, 'react', 'Demo').map((p) => p.name);
    assert.deepEqual(names, ['label']);
  } finally {
    fs.rmSync(libraryDir, { recursive: true, force: true });
  }
});

test('no @internal prop from src/components reaches a published API table', () => {
  const componentsDir = path.resolve(pkgRoot, '../../src/components');
  const internalRe = /\/\*\*[^*]*@internal[^*]*\*\/\s*([A-Za-z_$][\w$]*)\??:/g;
  let checked = 0;
  for (const file of fs.readdirSync(componentsDir).filter((f) => f.endsWith('.lite.tsx'))) {
    const name = file.replace('.lite.tsx', '');
    if (!fs.existsSync(path.join(pkgRoot, 'content', 'api', `${name}.json`))) continue;
    const internal = new Set([...fs.readFileSync(path.join(componentsDir, file), 'utf-8').matchAll(internalRe)].map((m) => m[1]));
    if (internal.size === 0) continue;
    const tables = generateAndCheckComponentApi(name, { pkgRoot, checkOnly: true });
    for (const fw of FRAMEWORKS) {
      const leaked = tables[fw].map((r) => r.name).filter((n) => internal.has(n));
      assert.deepEqual(leaked, [], `${name} (${fw}) documents @internal props`);
    }
    checked++;
  }
  assert.ok(checked > 0, 'expected at least one component with @internal props');
});
