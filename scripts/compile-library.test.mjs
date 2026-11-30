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
    reactDistFiles.every((f) => f.endsWith('.js') || f.endsWith('.d.ts') || f.endsWith('.css')),
    'expected library/react/dist to contain only .js, .d.ts, and .css files'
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
    const scriptStart = content.indexOf('<script');
    const scriptEnd = content.lastIndexOf('</script>');
    if (scriptStart >= 0 && scriptEnd > scriptStart) {
      const scriptBody = content.slice(scriptStart, scriptEnd);
      assert.doesNotMatch(
        scriptBody,
        /import\s+\{[^}]*\btype\s+/,
        `${file} must not use TS 4.5 inline type imports (incompatible with Babel 7.12)`
      );
    }
    const tplStart = content.indexOf('<template>');
    const tplEnd = content.lastIndexOf('</template>');
    if (tplStart >= 0 && tplEnd > tplStart) {
      const tplBody = content.slice(tplStart + '<template>'.length, tplEnd);
      assert.doesNotMatch(
        tplBody,
        /\?\.|\?\?/,
        `${file} template must not use ?. or ?? (incompatible with vue-template-compiler 2.6)`
      );
    }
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

  const angularBtn = await fs.readFile(path.join(libraryDir, 'angular/dist/Button.js'), 'utf-8');
  assert.ok(angularBtn.length > 0, 'expected non-empty library/angular/dist/Button.js');
  for (const target of [...TARGETS, 'tokens']) {
    const rawSources = (await fs.readdir(path.join(libraryDir, target, 'dist'))).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.d.ts'));
    assert.deepEqual(rawSources, [], `library/${target}/dist must not ship raw TypeScript sources (consumers resolve them before .d.ts)`);
  }

  for (const target of TARGETS) {
    if (target === 'react') {
      const indexJs = await fs.readFile(path.join(libraryDir, 'react/dist/index.js'), 'utf-8');
      assert.ok(indexJs.includes('Button'), 'expected library/react/dist/index.js to export Button');
      assert.ok(indexJs.includes("export * from './utils.js'"), 'expected library/react/dist/index.js to re-export ./utils.js');
      assert.ok(indexJs.includes("export * from './runtime.js'"), 'expected library/react/dist/index.js to re-export ./runtime.js');
    } else {
      const indexContent = await fs.readFile(path.join(libraryDir, target, 'dist/index.js'), 'utf-8');
      assert.ok(indexContent.includes('Button'), `expected library/${target}/dist/index.js to export Button`);
      assert.ok(indexContent.includes("export * from './utils'"), `expected library/${target}/dist/index.js to re-export utils`);
      if (target === 'vue3' || target === 'vue2') {
        assert.ok(indexContent.includes("export * from './runtime'"), `expected library/${target}/dist/index.js to re-export runtime`);
        const runtimeContent = await fs.readFile(path.join(libraryDir, target, 'dist/runtime.js'), 'utf-8');
        assert.ok(runtimeContent.includes('useFormField'), `expected library/${target}/dist/runtime.js to define useFormField`);
        if (target === 'vue2') {
          assert.ok(!/mixin/i.test(runtimeContent), 'library/vue2/dist/runtime.js must expose composition-style helpers only (no mixins)');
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
    const utilsTypes = collectExportedTypeNames(utilsDts);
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

  for (const tokenFile of ['tokens.json', 'theme.css', 'tokens.css', 'tokens.js', 'tokens.d.ts']) {
    const stat = await fs.stat(path.join(libraryDir, 'tokens/dist', tokenFile));
    assert.ok(stat.isFile(), `expected library/tokens/dist/${tokenFile} to exist`);
  }

  const parseSemver = (v) => v.split('.').map((n) => Number(n));
  const isAtMost14 = (v) => {
    const [maj = 0, min = 0, pat = 0] = parseSemver(v);
    if (maj !== 14) return maj < 14;
    if (min !== 0) return min < 0;
    return pat <= 0;
  };
  const angularDistJs = (await fs.readdir(path.join(libraryDir, 'angular/dist'))).filter((f) => f.endsWith('.js')).sort();
  assert.ok(angularDistJs.length > 40, `expected >40 compiled Angular .js files, got ${angularDistJs.length}`);
  let totalPartialVersions = 0;
  for (const file of angularDistJs) {
    const content = await fs.readFile(path.join(libraryDir, 'angular/dist', file), 'utf-8');
    const minVersions = [...content.matchAll(/minVersion:\s*"([^"]+)"/g)].map((m) => m[1]);
    for (const ver of minVersions) {
      assert.ok(isAtMost14(ver), `library/angular/dist/${file} has minVersion "${ver}" > "14.0.0"`);
    }
    const declVersions = [...content.matchAll(/ɵɵngDeclare\w+\(\{\s*minVersion:\s*"[^"]+",\s*version:\s*"([^"]+)"/g)].map((m) => m[1]);
    for (const ver of declVersions) {
      assert.ok(ver.startsWith('14.'), `library/angular/dist/${file} partial declaration version "${ver}" must start with "14."`);
      totalPartialVersions++;
    }
  }
  assert.ok(totalPartialVersions > 200, `expected >200 partial declarations with version "14.x", got ${totalPartialVersions}`);

  const angularPkg = JSON.parse(await fs.readFile(path.join(libraryDir, 'angular/package.json'), 'utf-8'));
  assert.equal(angularPkg.peerDependencies?.['@angular/core'], '>=14.0.0', 'library/angular peerDependencies.@angular/core must be >=14.0.0');
  assert.equal(angularPkg.peerDependencies?.['@angular/common'], '>=14.0.0', 'library/angular peerDependencies.@angular/common must be >=14.0.0');
});

test('S4a: Angular 14 + TypeScript 4.7 consumer strictTemplates type-check and Angular 14 linker check over library/angular/dist', async () => {
  const { createRequire } = await import('node:module');
  const { pathToFileURL } = await import('node:url');
  const os = await import('node:os');
  const ng14Require = createRequire(path.join(rootDir, 'tools/angular14/package.json'));
  const ngTs = ng14Require('typescript');
  assert.ok(ngTs.version.startsWith('4.7.'), `expected tools/angular14 TypeScript 4.7.x, got ${ngTs.version}`);
  const ngc = await import(pathToFileURL(ng14Require.resolve('@angular/compiler-cli')).href);
  assert.ok(ngc.VERSION.full.startsWith('14.'), `expected tools/angular14 @angular/compiler-cli 14.x, got ${ngc.VERSION.full}`);

  const ngCore = path.dirname(ng14Require.resolve('@angular/core/package.json'));
  const ngCommon = path.dirname(ng14Require.resolve('@angular/common/package.json'));
  const rxjsDir = path.dirname(ng14Require.resolve('rxjs/package.json'));
  const tslibDir = path.dirname(ng14Require.resolve('tslib/package.json'));
  const clsxDir = path.join(rootDir, 'node_modules/clsx');
  const twMergeDir = path.join(rootDir, 'node_modules/tailwind-merge');

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kd-ng14-consumer-'));
  try {
    const pkgDistDir = path.join(tmpDir, 'pkg/dist');
    await fs.mkdir(pkgDistDir, { recursive: true });
    await fs.cp(path.join(libraryDir, 'angular/dist'), pkgDistDir, { recursive: true });

    const buildConsumerSource = (extraTemplate = '') => `import { Component, NgModule } from "@angular/core";
import {
  Button,
  ButtonModule,
  DatePicker,
  DatePickerModule,
  InputDropdown,
  InputDropdownModule,
  Toast,
  ToastModule,
  type ButtonProps,
  type DatePickerProps,
  type InputDropdownProps,
  type ToastProps,
} from "@komerce-design/angular";

@Component({
  selector: "kd-ng14-consumer",
  template: \`
    <kd-button [variant]="btnVariant" [disabled]="false">Save</kd-button>
    <kd-date-picker [mode]="dpMode" [editable]="true" (onValueChange)="onDate($event)"></kd-date-picker>
    <kd-input-dropdown [placeholder]="ddPlaceholder" [open]="false"></kd-input-dropdown>
    <kd-toast [type]="toastType" [open]="true" [title]="'Saved'"></kd-toast>
    ${extraTemplate}
  \`,
})
export class Ng14ConsumerComponent {
  btnVariant: ButtonProps["variant"] = "primary";
  dpMode: DatePickerProps["mode"] = "range";
  ddPlaceholder: InputDropdownProps["placeholder"] = "Pick one";
  toastType: ToastProps["type"] = "success";
  refs = [Button, DatePicker, InputDropdown, Toast];
  onDate(_val: string): void {}
}

@NgModule({
  declarations: [Ng14ConsumerComponent],
  imports: [ButtonModule, DatePickerModule, InputDropdownModule, ToastModule],
})
export class Ng14ConsumerModule {}
`;

    const runNgcConsumer = async (sourceText) => {
      const consumerFile = path.join(tmpDir, 'consumer.ts');
      await fs.writeFile(consumerFile, sourceText, 'utf-8');
      const res = ngc.performCompilation({
        rootNames: [consumerFile],
        options: {
          target: ngTs.ScriptTarget.ES2020,
          module: ngTs.ModuleKind.ES2020,
          moduleResolution: ngTs.ModuleResolutionKind.NodeJs,
          experimentalDecorators: true,
          allowSyntheticDefaultImports: true,
          strict: true,
          noPropertyAccessFromIndexSignature: true,
          noImplicitOverride: true,
          noImplicitReturns: true,
          noEmit: true,
          skipLibCheck: false,
          strictTemplates: true,
          strictInputTypes: true,
          fullTemplateTypeCheck: true,
          rootDir: tmpDir,
          outDir: path.join(tmpDir, 'out'),
          paths: {
            '@komerce-design/angular': [path.join(pkgDistDir, 'index.d.ts')],
            '@angular/core': [ngCore],
            '@angular/common': [ngCommon],
            rxjs: [rxjsDir],
            tslib: [tslibDir],
            clsx: [clsxDir],
            'tailwind-merge': [twMergeDir],
          },
        },
      });
      return (res.diagnostics || [])
        .filter((d) => d.category === ngTs.DiagnosticCategory.Error)
        .map((d) => ngTs.flattenDiagnosticMessageText(d.messageText, ' '));
    };

    const validDiags = await runNgcConsumer(buildConsumerSource());
    assert.deepEqual(validDiags, [], `Angular 14 + TS 4.7 strictTemplates consumer must compile with 0 errors, got: ${JSON.stringify(validDiags)}`);

    const invalidDiags = await runNgcConsumer(buildConsumerSource(`<kd-date-picker [mode]="'week'"></kd-date-picker>`));
    assert.ok(
      invalidDiags.some((m) => m.includes('"week"')),
      `Angular 14 strictTemplates must reject invalid [mode]="'week'", got: ${JSON.stringify(invalidDiags)}`
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }

  const compilerCliRequire = createRequire(ng14Require.resolve('@angular/compiler-cli/package.json'));
  const babel = compilerCliRequire('@babel/core');
  const linkerMod = await import(pathToFileURL(ng14Require.resolve('@angular/compiler-cli/linker/babel')).href);
  const angularDistDir = path.join(libraryDir, 'angular/dist');
  const jsFiles = (await fs.readdir(angularDistDir)).filter((f) => f.endsWith('.js')).sort();
  assert.ok(jsFiles.length > 40, `expected >40 .js files in library/angular/dist, got ${jsFiles.length}`);
  let linkedCount = 0;
  for (const file of jsFiles) {
    const filePath = path.join(angularDistDir, file);
    const code = await fs.readFile(filePath, 'utf-8');
    const res = babel.transformSync(code, {
      filename: filePath,
      plugins: [[linkerMod.default, {}]],
      compact: false,
    });
    assert.ok(!res.code.includes('ɵɵngDeclare'), `Angular 14 linker must link all partial declarations in ${file}`);
    if (res.code.includes('ɵɵdefineComponent') || res.code.includes('ɵɵdefineDirective') || res.code.includes('ɵɵdefineNgModule')) {
      linkedCount++;
    }
  }
  assert.ok(linkedCount > 100, `expected >100 Angular files linked to ɵɵdefine*, got ${linkedCount}`);
});

test('library components keep safe defaults, native input attributes and reduced-motion variants', async () => {
  const { createRequire } = await import('node:module');
  const { pathToFileURL } = await import('node:url');
  const reactRequire = createRequire(path.join(libraryDir, 'react/package.json'));
  const React = reactRequire('react');
  const { renderToStaticMarkup } = reactRequire('react-dom/server');
  const load = async (name) => (await import(pathToFileURL(path.join(libraryDir, `react/dist/${name}.js`)).href)).default;

  const Dialog = await load('Dialog');
  const DialogHeader = await load('DialogHeader');
  const DialogTitle = await load('DialogTitle');
  const DialogDescription = await load('DialogDescription');
  const DialogFooter = await load('DialogFooter');
  const DialogClose = await load('DialogClose');
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(Dialog, { inline: true })), /data-modal-surface/, 'Dialog must render closed by default');
  assert.match(renderToStaticMarkup(React.createElement(Dialog, { inline: true, open: true, heading: 'Hi' })), /role="dialog"/);
  assert.match(renderToStaticMarkup(React.createElement(Dialog, { inline: true, open: true, role: 'alertdialog', heading: 'Warn', showFooter: true })), /role="alertdialog"/);
  const composedDialogHtml = renderToStaticMarkup(
    React.createElement(
      Dialog,
      { inline: true, open: true },
      React.createElement(
        DialogHeader,
        null,
        React.createElement(DialogTitle, null, 'Custom Title'),
        React.createElement(DialogDescription, null, 'Custom Description')
      ),
      React.createElement(DialogFooter, null, React.createElement(DialogClose, null, 'Dismiss'))
    )
  );
  assert.match(composedDialogHtml, /data-dialog-title[^>]*>Custom Title<\/h2>/);
  assert.match(composedDialogHtml, /data-dialog-description[^>]*>Custom Description<\/p>/);
  assert.match(composedDialogHtml, /data-dialog-close[^>]*>Dismiss<\/button>/);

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

test('V0 cn() merge guard: merges kd: prefixed utilities including rounded-kd-* custom class group', async () => {
  const { pathToFileURL } = await import('node:url');
  const utilsUrl = pathToFileURL(path.join(libraryDir, 'react/dist/utils.js')).href;
  const utils = await import(utilsUrl);

  assert.equal(utils.cn('kd:px-4 kd:py-2', 'kd:px-6'), 'kd:py-2 kd:px-6');
  assert.equal(utils.cn('kd:rounded-kd-lg', 'kd:rounded-full'), 'kd:rounded-full');
  assert.equal(utils.cn('kd:rounded-full', 'kd:rounded-kd-md'), 'kd:rounded-kd-md');
});

test('V0 CSS contract guard: all class tokens in sources use kd: prefix, roots carry data-kd, and packages ship styles.css, styles.layer.css, and fonts.css', async () => {
  const ts = (await import('typescript')).default;
  const { pathToFileURL } = await import('node:url');
  const utilsUrl = pathToFileURL(path.join(libraryDir, 'react/dist/utils.js')).href;
  const utils = await import(utilsUrl);

  // 2. AST guard over src/{components,icons,examples}/*.lite.tsx (runs before helper checks so unprefixed class tokens in sources are reported immediately)
  const unprefixedViolations = [];
  const missingDataKdRoots = [];
  const isClassPropName = (name) => name === 'class' || /Class(?:Name)?$/.test(name);

  function checkClassString(raw, loc) {
    for (const tok of raw.split(/\s+/).filter(Boolean)) {
      if (!tok.startsWith('kd:')) {
        unprefixedViolations.push(`${loc}: "${tok}"`);
      }
    }
  }

  function collectStringsInClassExpr(node, sf, relFile) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      checkClassString(node.text, `${relFile}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`);
      return;
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const fn = node.expression.text;
      if (fn === 'cva') {
        // cva(value, map, fallback): only inspect map (arg 1), not variant key (arg 0) or fallback key (arg 2)
        if (node.arguments[1]) collectStringsInClassExpr(node.arguments[1], sf, relFile);
        return;
      }
      if (fn === 'cn') {
        for (const arg of node.arguments) collectStringsInClassExpr(arg, sf, relFile);
        return;
      }
      // Do not inspect arguments to state helpers like createDialogState({ id: 'alert-dialog' })
      return;
    }
    if (ts.isBinaryExpression(node)) {
      // Skip comparison operands like props.roundness === 'round'
      if ([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(node.operatorToken.kind)) {
        return;
      }
      if (node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken || node.operatorToken.kind === ts.SyntaxKind.BarBarToken) {
        collectStringsInClassExpr(node.right, sf, relFile);
        return;
      }
    }
    if (ts.isConditionalExpression(node)) {
      collectStringsInClassExpr(node.whenTrue, sf, relFile);
      collectStringsInClassExpr(node.whenFalse, sf, relFile);
      return;
    }
    if (ts.isObjectLiteralExpression(node)) {
      for (const prop of node.properties) {
        if (ts.isPropertyAssignment(prop)) collectStringsInClassExpr(prop.initializer, sf, relFile);
      }
      return;
    }
    if (ts.isParenthesizedExpression(node) || ts.isJsxExpression(node)) {
      if (node.expression) collectStringsInClassExpr(node.expression, sf, relFile);
    }
  }

  for (const group of ['components', 'icons', 'examples']) {
    const dir = path.join(rootDir, 'src', group);
    const files = (await fs.readdir(dir)).filter((f) => f.endsWith('.lite.tsx')).sort();
    for (const file of files) {
      const relFile = `src/${group}/${file}`;
      const source = await fs.readFile(path.join(dir, file), 'utf-8');
      if (group !== 'examples' && !/\bdata-kd\b/.test(source)) {
        missingDataKdRoots.push(relFile);
      }
      const sf = ts.createSourceFile(relFile, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const visit = (node) => {
        if (ts.isJsxAttribute(node)) {
          const attrName = node.name.getText(sf);
          if (isClassPropName(attrName) && node.initializer) {
            collectStringsInClassExpr(node.initializer, sf, relFile);
          }
        } else if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useDefaultProps') {
          const arg = node.arguments[0];
          if (arg && ts.isObjectLiteralExpression(arg)) {
            for (const prop of arg.properties) {
              if (ts.isPropertyAssignment(prop) && isClassPropName(prop.name.getText(sf))) {
                collectStringsInClassExpr(prop.initializer, sf, relFile);
              }
            }
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(sf);
    }
  }

  assert.deepEqual(unprefixedViolations.slice(0, 20), [], `Found ${unprefixedViolations.length} unprefixed class tokens (first 20 shown)`);
  assert.deepEqual(missingDataKdRoots, [], `Components missing data-kd attribute: ${missingDataKdRoots.join(', ')}`);

  // 3. Core helper class return values
  for (const pos of ['top', 'bottom', 'left', 'right']) {
    for (const align of ['start', 'center', 'end']) {
      for (const tok of utils.getTooltipPositionClasses(pos, align).split(/\s+/).filter(Boolean)) {
        assert.ok(tok.startsWith('kd:'), `getTooltipPositionClasses(${pos}, ${align}) emitted unprefixed token "${tok}"`);
      }
      for (const tok of utils.getTooltipDotClasses(pos, align).split(/\s+/).filter(Boolean)) {
        assert.ok(tok.startsWith('kd:'), `getTooltipDotClasses(${pos}, ${align}) emitted unprefixed token "${tok}"`);
      }
    }
  }
  const resolvedSeries = utils.resolveSeriesColor(undefined, 0);
  for (const k of ['strokeClass', 'fillClass', 'bgClass', 'textClass']) {
    assert.ok(resolvedSeries[k].startsWith('kd:'), `resolveSeriesColor().${k} must start with kd:, got "${resolvedSeries[k]}"`);
  }

  // 4. tokens-motion.css and PreviewDefaults.ts guard
  const motionCss = await fs.readFile(path.join(rootDir, 'scripts/tokens-motion.css'), 'utf-8');
  assert.doesNotMatch(motionCss, /(?<!kd\\:)\.group\\\/col/, 'scripts/tokens-motion.css must use .kd\\:group\\/col');
  const previewDefaults = await fs.readFile(path.join(rootDir, 'apps/docs/.vitepress/theme/components/PreviewDefaults.ts'), 'utf-8');
  assert.doesNotMatch(previewDefaults, /colorClass:\s*'(?!kd:)[^']+'/, 'PreviewDefaults.ts colorClass must use kd: prefix');

  // 5. Compiled CSS files in every framework package + tokens
  for (const pkg of [...TARGETS, 'tokens']) {
    const pkgJson = JSON.parse(await fs.readFile(path.join(libraryDir, pkg, 'package.json'), 'utf-8'));
    assert.equal(pkgJson.exports?.['./styles.css'], './dist/styles.css', `library/${pkg}/package.json must export ./styles.css`);
    assert.equal(pkgJson.exports?.['./styles.layer.css'], './dist/styles.layer.css', `library/${pkg}/package.json must export ./styles.layer.css`);
    assert.equal(pkgJson.exports?.['./fonts.css'], './dist/fonts.css', `library/${pkg}/package.json must export ./fonts.css`);
    assert.ok(Array.isArray(pkgJson.sideEffects) && pkgJson.sideEffects.includes('./dist/*.css'), `library/${pkg}/package.json must mark ./dist/*.css in sideEffects`);

    const stylesCss = await fs.readFile(path.join(libraryDir, pkg, 'dist/styles.css'), 'utf-8');
    const stylesLayerCss = await fs.readFile(path.join(libraryDir, pkg, 'dist/styles.layer.css'), 'utf-8');
    const fontsCss = await fs.readFile(path.join(libraryDir, pkg, 'dist/fonts.css'), 'utf-8');

    assert.equal((stylesCss.match(/\brem\b/g) || []).length, 0, `library/${pkg}/dist/styles.css must contain 0 rem units`);
    assert.equal((stylesCss.match(/@layer\b/g) || []).length, 0, `library/${pkg}/dist/styles.css must be unlayered (0 @layer blocks)`);
    assert.match(stylesCss, /\[data-kd\]/, `library/${pkg}/dist/styles.css must include [data-kd] scoped reset`);
    assert.match(stylesCss, /:where\([^)]*\[data-kd\]/, `library/${pkg}/dist/styles.css preflight must wrap [data-kd] in :where() for zero specificity`);
    assert.doesNotMatch(stylesCss, /\[data-kd\]\s+:where\(/, `library/${pkg}/dist/styles.css must not use [0,1,0] "[data-kd] :where(" preflight selectors`);
    assert.match(stylesCss, /\.dark\s*\{[\s\S]*?--kd-color-primary-default:/, `library/${pkg}/dist/styles.css must define --kd-color-* in .dark`);
    assert.match(stylesCss, /\[role="button"\]/, `library/${pkg}/dist/styles.css must include [role="button"] cursor reset`);
    assert.doesNotMatch(stylesCss, /@font-face|fonts\.googleapis\.com/, `library/${pkg}/dist/styles.css must not load webfonts`);

    assert.match(stylesLayerCss, /@layer komerce\s*\{/, `library/${pkg}/dist/styles.layer.css must wrap rules in @layer komerce`);
    assert.equal((stylesLayerCss.match(/\brem\b/g) || []).length, 0, `library/${pkg}/dist/styles.layer.css must contain 0 rem units`);
    assert.match(fontsCss, /@font-face[\s\S]*?Plus Jakarta Sans/, `library/${pkg}/dist/fonts.css must provide Plus Jakarta Sans @font-face rules`);
  }
});
