import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileLibrary, collectExportedTypeNames, TARGETS } from './compile-library.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const libraryDir = path.resolve(rootDir, 'library');

test('compile-library.mjs compiles root src/*.lite.tsx into standalone library/* packages and copies tokens', async () => {
  const res = await compileLibrary({ rootDir, quiet: true });
  assert.ok(res.count > 40, `expected >40 components compiled, got ${res.count}`);

  for (const target of TARGETS) {
    const pkgJson = JSON.parse(await fs.readFile(path.join(libraryDir, target, 'package.json'), 'utf-8'));
    assert.equal(pkgJson.name, `@komerce-design/${target}`);
    const stat = await fs.stat(path.join(libraryDir, target, 'dist'));
    assert.ok(stat.isDirectory(), `expected library/${target}/dist directory to exist`);
  }

  const reactBtnJs = await fs.readFile(path.join(libraryDir, 'react/dist/Button.js'), 'utf-8');
  assert.ok(reactBtnJs.length > 0, 'expected non-empty library/react/dist/Button.js');
  const reactDistFiles = await fs.readdir(path.join(libraryDir, 'react/dist'));
  assert.ok(
    reactDistFiles.every((f) => f.endsWith('.js') || f.endsWith('.d.ts')),
    'expected library/react/dist to contain only .js and .d.ts files'
  );

  const vueBtn = await fs.readFile(path.join(libraryDir, 'vue3/dist/Button.vue'), 'utf-8');
  assert.ok(vueBtn.length > 0, 'expected non-empty library/vue3/dist/Button.vue');

  const svelteBtn = await fs.readFile(path.join(libraryDir, 'svelte/dist/Button.svelte'), 'utf-8');
  assert.ok(svelteBtn.length > 0, 'expected non-empty library/svelte/dist/Button.svelte');

  const vue2Btn = await fs.readFile(path.join(libraryDir, 'vue2/dist/Button.vue'), 'utf-8');
  assert.ok(vue2Btn.length > 0, 'expected non-empty library/vue2/dist/Button.vue');
  assert.match(vue2Btn, /\bname:\s*"kd-button"/);
  const vue2Files = (await fs.readdir(path.join(libraryDir, 'vue2/dist'))).filter((f) => f.endsWith('.vue'));
  for (const file of vue2Files) {
    const content = await fs.readFile(path.join(libraryDir, 'vue2/dist', file), 'utf-8');
    const match = content.match(/export\s+default\s*\{\s*name:\s*"([^"]+)"/);
    assert.ok(match && match[1].startsWith('kd-'), `${file} must declare a kd- prefixed Vue 2 component name`);
  }
  const vue2Hosts = vue2Files.filter((f) => vue2Files.includes(f.replace(/\.vue$/, 'View.vue')));
  assert.ok(vue2Hosts.includes('DatePicker.vue'), 'controller-backed DatePicker must compile to a Vue 2 host');
  assert.ok(!vue2Hosts.includes('Avatar.vue'), 'presentational Avatar must not get a controller host');
  for (const target of ['react', 'vue3', 'svelte', 'vue2', 'angular']) {
    for (const file of await fs.readdir(path.join(libraryDir, target, 'dist'))) {
      if (!/\.(js|ts|tsx|vue|svelte)$/.test(file) || file.startsWith('utils')) continue;
      const content = await fs.readFile(path.join(libraryDir, target, 'dist', file), 'utf-8');
      assert.ok(!content.includes('data-ctrl'), `${target}/${file} must not render the data-ctrl marker attribute`);
    }
  }

  const angularBtn = await fs.readFile(path.join(libraryDir, 'angular/dist/Button.ts'), 'utf-8');
  assert.ok(angularBtn.length > 0, 'expected non-empty library/angular/dist/Button.ts');

  for (const target of TARGETS) {
    if (target === 'react') {
      const indexJs = await fs.readFile(path.join(libraryDir, 'react/dist/index.js'), 'utf-8');
      assert.ok(indexJs.includes('Button'), 'expected library/react/dist/index.js to export Button');
      assert.ok(indexJs.includes("export * from './utils.js'"), 'expected library/react/dist/index.js to re-export ./utils.js');
      assert.ok(indexJs.includes("export * from './runtime.js'"), 'expected library/react/dist/index.js to re-export ./runtime.js');
    } else {
      const indexContent = await fs.readFile(path.join(libraryDir, target, 'dist/index.ts'), 'utf-8');
      assert.ok(indexContent.includes('Button'), `expected library/${target}/dist/index.ts to export Button`);
      assert.ok(indexContent.includes("export * from './utils'"), `expected library/${target}/dist/index.ts to re-export utils`);
      if (target === 'vue3' || target === 'vue2') {
        assert.ok(indexContent.includes("export * from './runtime'"), `expected library/${target}/dist/index.ts to re-export runtime`);
        const runtimeContent = await fs.readFile(path.join(libraryDir, target, 'dist/runtime.ts'), 'utf-8');
        assert.ok(runtimeContent.includes('useFormField'), `expected library/${target}/dist/runtime.ts to define useFormField`);
        if (target === 'vue2') {
          assert.ok(!/mixin/i.test(runtimeContent), 'library/vue2/dist/runtime.ts must expose composition-style helpers only (no mixins)');
        }
      }
    }
    await fs.stat(path.join(libraryDir, target, 'dist/index.js'));
    await fs.stat(path.join(libraryDir, target, 'dist/index.d.ts'));
    const indexDts = await fs.readFile(path.join(libraryDir, target, 'dist/index.d.ts'), 'utf-8');
    const utilsDts = await fs.readFile(path.join(libraryDir, target, 'dist/utils.d.ts'), 'utf-8');
    for (const sym of ['DatePickerProps', 'InputDropdownProps', 'CheckboxProps', 'ButtonProps', 'TimePickerProps']) {
      assert.match(indexDts, new RegExp(`\\b${sym}\\b`), `expected library/${target}/dist/index.d.ts to export ${sym}`);
    }
    for (const sym of ['DatePickerFormatArg', 'TimePickerFormatArg']) {
      assert.match(`${indexDts}\n${utilsDts}`, new RegExp(`\\b${sym}\\b`), `expected library/${target} entry types to export ${sym}`);
    }
    const utilsSource = await fs.readFile(path.join(libraryDir, target === 'react' ? 'vue3' : target, 'dist/utils.ts'), 'utf-8');
    const utilsTypes = collectExportedTypeNames(utilsSource);
    const paginationSource = await fs.readFile(path.join(rootDir, 'src/components/Pagination.lite.tsx'), 'utf-8');
    for (const sharedType of collectExportedTypeNames(paginationSource)) {
      if (!utilsTypes.has(sharedType)) continue;
      const indexMatches = indexDts.match(new RegExp(`\\b(?:interface|type)\\s+${sharedType}\\b|\\btype\\s+${sharedType}\\b`, 'g')) || [];
      const utilsMatches = utilsDts.match(new RegExp(`\\b(?:interface|type)\\s+${sharedType}\\b`, 'g')) || [];
      assert.equal(indexMatches.length + utilsMatches.length, 1, `${target}: shared type ${sharedType} in both component and utils must be emitted once`);
    }
    assert.doesNotMatch(indexDts, /\bselectedMonth\b|\bonGridSelect\b/, `library/${target}/dist/index.d.ts must not expose @internal props`);
    for (const file of (await fs.readdir(path.join(libraryDir, target, 'dist'))).filter((f) => f.endsWith('.d.ts') && !f.startsWith('utils') && !f.startsWith('runtime'))) {
      const dts = await fs.readFile(path.join(libraryDir, target, 'dist', file), 'utf-8');
      const propsIface = dts.match(/export interface \w+Props\s*\{[\s\S]*?\n\}/)?.[0] || '';
      assert.doesNotMatch(propsIface, /\bselectedMonth\b|\bonGridSelect\b|\bsnapshot\?:/, `${target}/${file} Props interface must not expose @internal props`);
    }
    await fs.stat(path.join(libraryDir, target, 'dist/utils.js'));
    await fs.stat(path.join(libraryDir, target, 'dist/utils.d.ts'));
    if (target === 'react' || target === 'vue3' || target === 'vue2') {
      await fs.stat(path.join(libraryDir, target, 'dist/runtime.js'));
      await fs.stat(path.join(libraryDir, target, 'dist/runtime.d.ts'));
    }
  }

  for (const tokenFile of ['tokens.json', 'theme.css', 'tokens.css', 'tokens.ts', 'tokens.js', 'tokens.d.ts']) {
    const stat = await fs.stat(path.join(libraryDir, 'tokens/dist', tokenFile));
    assert.ok(stat.isFile(), `expected library/tokens/dist/${tokenFile} to exist`);
  }
});

test('library components keep safe defaults, native input attributes and reduced-motion variants', async () => {
  const { createRequire } = await import('node:module');
  const { pathToFileURL } = await import('node:url');
  const reactRequire = createRequire(path.join(libraryDir, 'react/package.json'));
  const React = reactRequire('react');
  const { renderToStaticMarkup } = reactRequire('react-dom/server');
  const load = async (name) => (await import(pathToFileURL(path.join(libraryDir, `react/dist/${name}.js`)).href)).default;

  const AlertDialog = await load('AlertDialog');
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(AlertDialog, { inline: true })), /role="alertdialog"/, 'AlertDialog must render closed by default');
  assert.match(renderToStaticMarkup(React.createElement(AlertDialog, { inline: true, open: true, heading: 'Hi' })), /role="alertdialog"/);

  const BreadcrumbItem = await load('BreadcrumbItem');
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(BreadcrumbItem, { href: 'javascript:alert(1)' }, 'Home')), /<a\b/, 'unsafe href must not render a link');
  assert.match(renderToStaticMarkup(React.createElement(BreadcrumbItem, { href: '/orders' }, 'Orders')), /<a\b[^>]*href="\/orders"/);

  const InputText = await load('InputText');
  const html = renderToStaticMarkup(React.createElement(InputText, { autoComplete: 'username' }));
  assert.match(html, /autoComplete="username"|autocomplete="username"/);
  assert.doesNotMatch(html, /name="input-text"/, 'no fixture name default');

  const DatePicker = await load('DatePicker');
  const datePickerHtml = renderToStaticMarkup(React.createElement(DatePicker, { name: 'd', value: '2026-03-09' }));
  assert.match(
    datePickerHtml,
    /<input\b[^>]*type="hidden"[^>]*name="d"[^>]*value="2026-03-09"/,
    'DatePicker must submit its canonical ISO value through a hidden input'
  );

  for (const file of await fs.readdir(path.join(rootDir, 'src/components'))) {
    if (!file.endsWith('.lite.tsx')) continue;
    const source = await fs.readFile(path.join(rootDir, 'src/components', file), 'utf-8');
    if (/\bopen\?:\s*boolean/.test(source)) assert.match(source, /\bonOpenChange\?:/, `${file}: a controllable open prop needs onOpenChange`);
    for (const literal of source.match(/'[^'\n]*\btransition(?:-[a-z]+)?\b[^'\n]*'/g) || []) {
      assert.match(literal, /motion-reduce:transition-none/, `${file}: ${literal} needs motion-reduce:transition-none`);
    }
  }
});
