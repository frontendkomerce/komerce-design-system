import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { exportStaticDocs } from './export.mjs';
import { FRAMEWORKS, GUIDE_ITEMS } from './render.mjs';

function makeFixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kd-docs-export-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const outDir = path.join(root, 'site');
  const tokensCssPath = path.join(root, 'styles.css');
  const tokensRawCssPath = path.join(root, 'tokens.css');
  const docsCssPath = path.join(root, 'docs.css');
  const docsContentDist = path.join(root, 'docs-content-dist');
  const appDists = {};

  fs.writeFileSync(tokensCssPath, ':root { --kd-color-primary-default: #f15a24; }\n');
  fs.writeFileSync(tokensRawCssPath, ':root {\n  --color-primary-default: rgb(241, 90, 36);\n}\n');
  fs.writeFileSync(docsCssPath, '.docs-shell { margin: 0; }\n');

  fs.mkdirSync(path.join(docsContentDist, 'components'), { recursive: true });
  fs.writeFileSync(
    path.join(docsContentDist, 'index.json'),
    JSON.stringify([
      { slug: 'button', title: 'Button' },
      { slug: 'dialog', title: 'Dialog' },
    ])
  );
  fs.writeFileSync(
    path.join(docsContentDist, 'components', 'button.json'),
    JSON.stringify({
      slug: 'button',
      blocks: [
        { type: 'scenario', id: 'button/basic' },
        { type: 'scenario', id: 'button/variants' },
      ],
    })
  );
  fs.writeFileSync(
    path.join(docsContentDist, 'components', 'dialog.json'),
    JSON.stringify({
      slug: 'dialog',
      blocks: [{ type: 'scenario', id: 'dialog/confirm' }],
    })
  );

  for (const fw of FRAMEWORKS) {
    const fwDist = path.join(root, `docs-${fw.id}`);
    fs.mkdirSync(path.join(fwDist, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(fwDist, 'index.html'), `<!doctype html><title>${fw.id}</title>`);
    fs.writeFileSync(path.join(fwDist, 'assets', 'app.js'), `console.log('${fw.id}');`);
    appDists[fw.id] = fwDist;
  }

  return {
    root,
    outDir,
    appDists,
    docsContentDist,
    tokensCssPath,
    tokensRawCssPath,
    docsCssPath,
  };
}

test('exportStaticDocs builds .nojekyll, guides, assets, 5 SPAs, and pre-generated routes', async (t) => {
  const fixture = makeFixture(t);
  const result = await exportStaticDocs({
    outDir: fixture.outDir,
    appDists: fixture.appDists,
    docsContentDist: fixture.docsContentDist,
    tokensCssPath: fixture.tokensCssPath,
    tokensRawCssPath: fixture.tokensRawCssPath,
    docsCssPath: fixture.docsCssPath,
    cname: 'docs.komerce.id',
  });

  assert.equal(result.frameworks.length, FRAMEWORKS.length);
  assert.equal(result.guides.length, GUIDE_ITEMS.length);
  assert.equal(result.componentRoutes, 2);
  assert.equal(result.scenarioRoutes, 3);
  assert.equal(result.cname, 'docs.komerce.id');

  assert.ok(fs.existsSync(path.join(fixture.outDir, '.nojekyll')));
  assert.equal(fs.readFileSync(path.join(fixture.outDir, 'CNAME'), 'utf8'), 'docs.komerce.id\n');
  assert.ok(fs.readFileSync(path.join(fixture.outDir, 'index.html'), 'utf8').includes('Komerce Design System'));
  assert.ok(fs.readFileSync(path.join(fixture.outDir, '404.html'), 'utf8').includes('Halaman Tidak Ditemukan'));
  assert.ok(fs.readFileSync(path.join(fixture.outDir, 'guides', 'index.html'), 'utf8').includes('/guides/tokens'));
  assert.ok(fs.existsSync(path.join(fixture.outDir, '_tokens', 'styles.css')));
  assert.ok(fs.existsSync(path.join(fixture.outDir, '_docs', 'docs.css')));

  for (const item of GUIDE_ITEMS) {
    const guideFile = path.join(fixture.outDir, 'guides', item.slug, 'index.html');
    assert.ok(fs.existsSync(guideFile), `missing guide ${item.slug}`);
    const escapedTitle = item.title.replace(/&/g, '&amp;');
    assert.ok(fs.readFileSync(guideFile, 'utf8').includes(`<title>${escapedTitle}`));
  }

  for (const fw of FRAMEWORKS) {
    assert.ok(fs.existsSync(path.join(fixture.outDir, fw.id, 'index.html')));
    assert.ok(fs.existsSync(path.join(fixture.outDir, fw.id, 'assets', 'app.js')));
    assert.equal(
      fs.readFileSync(path.join(fixture.outDir, fw.id, 'components', 'button', 'index.html'), 'utf8'),
      `<!doctype html><title>${fw.id}</title>`
    );
    assert.equal(
      fs.readFileSync(path.join(fixture.outDir, fw.id, 'scenarios', 'dialog', 'confirm', 'index.html'), 'utf8'),
      `<!doctype html><title>${fw.id}</title>`
    );
  }
});

test('exportStaticDocs omits CNAME when not provided and fails fast on missing app dist', async (t) => {
  const fixture = makeFixture(t);
  await exportStaticDocs({
    outDir: fixture.outDir,
    appDists: fixture.appDists,
    docsContentDist: fixture.docsContentDist,
    tokensCssPath: fixture.tokensCssPath,
    tokensRawCssPath: fixture.tokensRawCssPath,
    docsCssPath: fixture.docsCssPath,
  });
  assert.equal(fs.existsSync(path.join(fixture.outDir, 'CNAME')), false);

  fs.rmSync(fixture.appDists.angular, { recursive: true, force: true });
  await assert.rejects(
    () =>
      exportStaticDocs({
        outDir: fixture.outDir,
        appDists: fixture.appDists,
        docsContentDist: fixture.docsContentDist,
        tokensCssPath: fixture.tokensCssPath,
        tokensRawCssPath: fixture.tokensRawCssPath,
        docsCssPath: fixture.docsCssPath,
      }),
    /Missing built app for "angular"/
  );
});

test('exportStaticDocs prefixes assets, links, and markdown hrefs when basePath is set', async (t) => {
  const fixture = makeFixture(t);
  const result = await exportStaticDocs({
    outDir: fixture.outDir,
    appDists: fixture.appDists,
    docsContentDist: fixture.docsContentDist,
    tokensCssPath: fixture.tokensCssPath,
    tokensRawCssPath: fixture.tokensRawCssPath,
    docsCssPath: fixture.docsCssPath,
    basePath: '/komerce-design-system/',
  });

  assert.equal(result.basePath, '/komerce-design-system');

  const indexHtml = fs.readFileSync(path.join(fixture.outDir, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('href="/komerce-design-system/_tokens/styles.css"'));
  assert.ok(indexHtml.includes('href="/komerce-design-system/_docs/docs.css"'));
  assert.ok(indexHtml.includes('href="/komerce-design-system/react/"'));
  assert.ok(indexHtml.includes('href="/komerce-design-system/guides/tokens"'));

  const redirectHtml = fs.readFileSync(path.join(fixture.outDir, 'guides', 'index.html'), 'utf8');
  assert.ok(redirectHtml.includes('url=/komerce-design-system/guides/tokens'));

  const gettingStartedHtml = fs.readFileSync(
    path.join(fixture.outDir, 'guides', 'getting-started', 'index.html'),
    'utf8'
  );
  assert.ok(gettingStartedHtml.includes('href="/komerce-design-system/_tokens/styles.css"'));
  assert.ok(gettingStartedHtml.includes('href="/komerce-design-system/guides/tokens"'));
  assert.ok(gettingStartedHtml.includes('href="/komerce-design-system/react/"'));
});
