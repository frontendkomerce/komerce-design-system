import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

function formatTsDiagnostics(diagnostics) {
  return ts.formatDiagnosticsWithColorAndContext(diagnostics, {
    getCurrentDirectory: () => process.cwd(),
    getCanonicalFileName: (f) => f,
    getNewLine: () => '\n',
  });
}

function resolveOptional(rootDir, candidates) {
  for (const rel of candidates) {
    const abs = path.resolve(rootDir, rel);
    return abs;
  }
  return null;
}

async function firstExisting(rootDir, candidates) {
  for (const rel of candidates) {
    const abs = path.resolve(rootDir, rel);
    try {
      await fs.access(abs);
      return abs;
    } catch {
      // continue
    }
  }
  return null;
}

function compileTsFiles(files, options, virtualFiles = new Map()) {
  const host = ts.createCompilerHost(options);
  const origGetSourceFile = host.getSourceFile.bind(host);
  const origFileExists = host.fileExists.bind(host);
  const origReadFile = host.readFile.bind(host);

  host.getSourceFile = (fileName, languageVersion, ...rest) => {
    const resolved = path.resolve(fileName);
    if (virtualFiles.has(resolved)) {
      return ts.createSourceFile(fileName, virtualFiles.get(resolved), languageVersion);
    }
    return origGetSourceFile(fileName, languageVersion, ...rest);
  };
  host.fileExists = (fileName) => virtualFiles.has(path.resolve(fileName)) || origFileExists(fileName);
  host.readFile = (fileName) => virtualFiles.get(path.resolve(fileName)) ?? origReadFile(fileName);

  const program = ts.createProgram([...files, ...virtualFiles.keys()], options, host);
  const emitRes = program.emit();
  const diags = ts
    .getPreEmitDiagnostics(program)
    .concat(emitRes.diagnostics)
    .filter((d) => d.category === ts.DiagnosticCategory.Error);

  if (diags.length > 0) {
    throw new Error(`TypeScript emit failed:\n${formatTsDiagnostics(diags)}`);
  }
}

// Sources are compiled in place; leaving them next to their .d.ts makes consumers type-check
// library source under their own compiler flags, because TypeScript resolves .ts before .d.ts.
async function removeCompiledSources(files) {
  await Promise.all(files.map((f) => fs.unlink(f)));
}

export async function emitTokensPackage(rootDir, distDir) {
  const entry = path.join(distDir, 'tokens.ts');
  compileTsFiles([entry], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    declaration: true,
    skipLibCheck: true,
    outDir: distDir,
    rootDir: distDir,
  });
  await removeCompiledSources([entry]);
}

export async function emitReactPackage(rootDir, srcDir, distDir = srcDir) {
  const entries = (await fs.readdir(srcDir))
    .filter((f) => f.endsWith('.tsx') || f.endsWith('.ts'))
    .map((f) => path.join(srcDir, f));

  const typesReact = await firstExisting(rootDir, [
    'node_modules/@types/react',
    'apps/example-react/node_modules/@types/react',
    'apps/docs/node_modules/@types/react',
  ]);
  const typesReactDom = await firstExisting(rootDir, [
    'node_modules/@types/react-dom',
    'apps/example-react/node_modules/@types/react-dom',
    'apps/docs/node_modules/@types/react-dom',
  ]);
  const clsxDir = await firstExisting(rootDir, ['node_modules/clsx']);
  const twMergeDir = await firstExisting(rootDir, ['node_modules/tailwind-merge']);

  const paths = {};
  if (typesReact) {
    paths['react'] = [path.join(typesReact, 'index.d.ts')];
    paths['react/jsx-runtime'] = [path.join(typesReact, 'jsx-runtime.d.ts')];
  }
  if (typesReactDom) {
    paths['react-dom'] = [path.join(typesReactDom, 'index.d.ts')];
  }
  if (clsxDir) paths['clsx'] = [clsxDir];
  if (twMergeDir) paths['tailwind-merge'] = [twMergeDir];

  compileTsFiles(entries, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    verbatimModuleSyntax: true,
    declaration: true,
    // Props marked /** @internal */ are filled by controllers and stay out of the public types.
    stripInternal: true,
    skipLibCheck: true,
    typeRoots: typesReact ? [path.dirname(typesReact)] : undefined,
    outDir: distDir,
    rootDir: srcDir,
    paths,
  });
}

export async function emitSfcWrapperPackage(rootDir, distDir, ext) {
  const tsFiles = (await fs.readdir(distDir))
    .filter((f) => f.endsWith('.ts'))
    .map((f) => path.join(distDir, f));

  const clsxDir = await firstExisting(rootDir, ['node_modules/clsx']);
  const twMergeDir = await firstExisting(rootDir, ['node_modules/tailwind-merge']);
  const paths = {};
  if (clsxDir) paths['clsx'] = [clsxDir];
  if (twMergeDir) paths['tailwind-merge'] = [twMergeDir];

  const shimPath = path.join(distDir, '__sfc-shims.d.ts');
  const shimContent =
    ext === '.vue'
      ? `declare module '*.vue' {\n  const component: any;\n  export default component;\n}\n`
      : `declare module '*.svelte' {\n  const component: any;\n  export default component;\n}\n`;

  compileTsFiles(
    tsFiles,
    {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      declaration: true,
      skipLibCheck: true,
      outDir: distDir,
      rootDir: distDir,
      paths,
    },
    new Map([[shimPath, shimContent]])
  );
  await removeCompiledSources(tsFiles);
}

export async function emitAngularPackage(rootDir, distDir) {
  const ng14Pkg = await firstExisting(rootDir, ['tools/angular14/package.json']);
  if (!ng14Pkg) {
    throw new Error('Cannot emit @komerce-design/angular: tools/angular14/package.json not found in workspace.');
  }
  const ng14Require = createRequire(ng14Pkg);
  const ngTs = ng14Require('typescript');
  const ngc = await import(pathToFileURL(ng14Require.resolve('@angular/compiler-cli')).href);
  const tsFiles = (await fs.readdir(distDir))
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'))
    .map((f) => path.join(distDir, f));

  const ngCore = path.dirname(ng14Require.resolve('@angular/core/package.json'));
  const ngCommon = path.dirname(ng14Require.resolve('@angular/common/package.json'));
  const rxjsDir = path.dirname(ng14Require.resolve('rxjs/package.json'));
  const tslibDir = path.dirname(ng14Require.resolve('tslib/package.json'));
  const clsxDir = await firstExisting(rootDir, ['node_modules/clsx']);
  const twMergeDir = await firstExisting(rootDir, ['node_modules/tailwind-merge']);

  const paths = {
    '@angular/core': [ngCore],
    '@angular/common': [ngCommon],
    rxjs: [rxjsDir],
    tslib: [tslibDir],
  };
  if (clsxDir) paths['clsx'] = [clsxDir];
  if (twMergeDir) paths['tailwind-merge'] = [twMergeDir];

  const res = ngc.performCompilation({
    rootNames: tsFiles,
    options: {
      target: ngTs.ScriptTarget.ES2022,
      module: ngTs.ModuleKind.ESNext,
      moduleResolution: ngTs.ModuleResolutionKind.NodeJs,
      allowSyntheticDefaultImports: true,
      experimentalDecorators: true,
      strict: false,
      noImplicitAny: false,
      declaration: true,
      stripInternal: true,
      skipLibCheck: true,
      compilationMode: 'partial',
      outDir: distDir,
      rootDir: distDir,
      paths,
    },
  });

  const errors = (res.diagnostics || []).filter((d) => d.category === ngTs.DiagnosticCategory.Error);
  if (errors.length > 0) {
    throw new Error(`Angular partial compilation failed:\n${formatTsDiagnostics(errors)}`);
  }
  await removeCompiledSources(tsFiles);
}

const PX_THEME_OVERRIDES = `
@theme {
  --spacing: 4px;
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;
  --breakpoint-2xl: 1536px;
  --container-3xs: 256px;
  --container-2xs: 288px;
  --container-xs: 320px;
  --container-sm: 384px;
  --container-md: 448px;
  --container-lg: 512px;
  --container-xl: 576px;
  --container-2xl: 672px;
  --container-3xl: 768px;
  --container-4xl: 896px;
  --container-5xl: 1024px;
  --container-6xl: 1152px;
  --container-7xl: 1280px;
  --text-xs: 12px;
  --text-sm: 14px;
  --text-base: 16px;
  --text-lg: 18px;
  --text-xl: 20px;
  --text-2xl: 24px;
  --text-3xl: 30px;
  --text-4xl: 36px;
  --text-5xl: 48px;
  --text-6xl: 60px;
  --text-7xl: 72px;
  --text-8xl: 96px;
  --text-9xl: 128px;
  --radius: 4px;
  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-3xl: 24px;
  --radius-4xl: 32px;
}
`;

const SCOPED_RESET_CSS = `
/* Komerce Design V0 — Scoped Reset (zero specificity via :where) */
:where([data-kd], [data-kd] *),
:where([data-kd])::after,
:where([data-kd])::before,
:where([data-kd]) ::after,
:where([data-kd]) ::before,
:where([data-kd])::backdrop,
:where([data-kd]) ::backdrop,
:where([data-kd])::file-selector-button,
:where([data-kd]) ::file-selector-button {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0 solid;
}

:where([data-kd]) {
  font-family: var(--kd-font-body, "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  color: var(--kd-color-foreground-default, rgb(10, 10, 10));
  text-align: left;
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  font-feature-settings: normal;
  font-variation-settings: normal;
  -webkit-tap-highlight-color: transparent;
}

:where([data-kd]:is(hr), [data-kd] hr) {
  height: 0;
  color: inherit;
  border-top-width: 1px;
}

:where([data-kd]:is(abbr[title]), [data-kd] abbr[title]) {
  -webkit-text-decoration: underline dotted;
  text-decoration: underline dotted;
}

:where([data-kd]:is(h1, h2, h3, h4, h5, h6), [data-kd] :is(h1, h2, h3, h4, h5, h6)) {
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  color: inherit;
}

:where([data-kd]:is(p, blockquote, dl, dd, figure, pre, address), [data-kd] :is(p, blockquote, dl, dd, figure, pre, address)) {
  margin: 0;
}

:where([data-kd]:is(a), [data-kd] a, [data-kd]:is(a):hover, [data-kd] a:hover) {
  color: inherit;
  -webkit-text-decoration: inherit;
  text-decoration: inherit;
}

:where([data-kd]:is(b, strong), [data-kd] :is(b, strong)) {
  font-weight: bolder;
}

:where([data-kd]:is(code, kbd, samp, pre), [data-kd] :is(code, kbd, samp, pre)) {
  font-family: var(--kd-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace);
  font-size: 1em;
}

:where([data-kd]:is(small), [data-kd] small) {
  font-size: 80%;
}

:where([data-kd]:is(sub, sup), [data-kd] :is(sub, sup)) {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}

:where([data-kd]:is(sub), [data-kd] sub) {
  bottom: -0.25em;
}

:where([data-kd]:is(sup), [data-kd] sup) {
  top: -0.5em;
}

:where([data-kd]:is(table), [data-kd] table) {
  text-indent: 0;
  border-color: inherit;
  border-collapse: collapse;
}

:where([data-kd]:is(caption), [data-kd] caption) {
  text-align: inherit;
  color: inherit;
  caption-side: top;
}

:where([data-kd]:is(th), [data-kd] th) {
  text-align: inherit;
  color: inherit;
}

:where([data-kd]:is(ol, ul, menu), [data-kd] :is(ol, ul, menu)) {
  list-style: none;
}

:where([data-kd]:is(img, svg, video, canvas, audio, iframe, embed, object), [data-kd] :is(img, svg, video, canvas, audio, iframe, embed, object)) {
  display: block;
  vertical-align: middle;
}

:where([data-kd]:is(img, video), [data-kd] :is(img, video)) {
  max-width: 100%;
  height: auto;
}

:where([data-kd]:is(label)) {
  display: inline;
  margin: 0;
}

:where([data-kd] label) {
  display: inline;
  margin: 0;
  color: inherit;
  font-size: inherit;
  line-height: inherit;
}

:where([data-kd]:is(button, input, select, optgroup, textarea)),
:where([data-kd])::file-selector-button {
  font-feature-settings: normal;
  font-variation-settings: normal;
  letter-spacing: normal;
  border-radius: 0;
  background-color: transparent;
  opacity: 1;
}

:where([data-kd] :is(button, input, select, optgroup, textarea)),
:where([data-kd]) ::file-selector-button {
  font: inherit;
  font-feature-settings: inherit;
  font-variation-settings: inherit;
  letter-spacing: inherit;
  color: inherit;
  border-radius: 0;
  background-color: transparent;
  opacity: 1;
}

:where([data-kd]:is(button, [type="button"], [type="reset"], [type="submit"]), [data-kd] :is(button, [type="button"], [type="reset"], [type="submit"])),
:where([data-kd])::file-selector-button,
:where([data-kd]) ::file-selector-button {
  appearance: button;
}

:where([data-kd]:is([role="button"]), [data-kd] [role="button"], [data-kd]:is(button, [type="button"], [type="reset"], [type="submit"], [role="button"]):not(:disabled), [data-kd] :is(button, [type="button"], [type="reset"], [type="submit"], [role="button"]):not(:disabled)) {
  cursor: pointer;
}

[data-kd].kd\\:cursor-not-allowed:not(:disabled),
[data-kd] .kd\\:cursor-not-allowed:not(:disabled),
[data-kd].kd\\:cursor-not-allowed,
[data-kd] .kd\\:cursor-not-allowed {
  cursor: not-allowed;
}

[data-kd].kd\\:cursor-default:not(:disabled),
[data-kd] .kd\\:cursor-default:not(:disabled) {
  cursor: default;
}

:where([data-kd]:is(button):focus, [data-kd] button:focus) {
  outline: none;
}

:where([data-kd]:is([type="search"]), [data-kd] [type="search"]) {
  -webkit-appearance: none;
  appearance: none;
  outline-offset: -2px;
}

:where([data-kd]:is(textarea), [data-kd] textarea) {
  resize: vertical;
}

:where([data-kd])::placeholder,
:where([data-kd]) ::placeholder {
  opacity: 1;
  color: color-mix(in oklab, currentcolor 50%, transparent);
}
`;

const FONTS_CSS = `/* Komerce Design System — Optional Plus Jakarta Sans Webfont */
@font-face {
  font-family: "Plus Jakarta Sans";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: local("Plus Jakarta Sans Regular"), local("PlusJakartaSans-Regular"),
    url("https://fonts.gstatic.com/s/plusjakartasans/v8/L0x5DF4xlVMF-BfR8bXMIjhLq3-cXbKDO1w.woff2") format("woff2");
}
@font-face {
  font-family: "Plus Jakarta Sans";
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: local("Plus Jakarta Sans Medium"), local("PlusJakartaSans-Medium"),
    url("https://fonts.gstatic.com/s/plusjakartasans/v8/L0x5DF4xlVMF-BfR8bXMIjhLq3-cXbKDO1w.woff2") format("woff2");
}
@font-face {
  font-family: "Plus Jakarta Sans";
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: local("Plus Jakarta Sans SemiBold"), local("PlusJakartaSans-SemiBold"),
    url("https://fonts.gstatic.com/s/plusjakartasans/v8/L0x5DF4xlVMF-BfR8bXMIjhLq3-cXbKDO1w.woff2") format("woff2");
}
@font-face {
  font-family: "Plus Jakarta Sans";
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: local("Plus Jakarta Sans Bold"), local("PlusJakartaSans-Bold"),
    url("https://fonts.gstatic.com/s/plusjakartasans/v8/L0x5DF4xlVMF-BfR8bXMIjhLq3-cXbKDO1w.woff2") format("woff2");
}
`;

function unwrapLayerProperties(css, targetLayer = null) {
  let out = css.replace(/^@layer\s+properties\s*;\s*\n?/gm, '');
  const marker = '@layer properties';
  let idx = out.indexOf(marker);
  while (idx !== -1) {
    const braceStart = out.indexOf('{', idx + marker.length);
    if (braceStart === -1) break;
    let depth = 1;
    let i = braceStart + 1;
    while (i < out.length && depth > 0) {
      if (out[i] === '{') depth++;
      else if (out[i] === '}') depth--;
      i++;
    }
    if (depth !== 0) break;
    const inner = out.slice(braceStart + 1, i - 1).trim();
    const replacement = targetLayer ? `@layer ${targetLayer} {\n  ${inner}\n}` : inner;
    out = `${out.slice(0, idx)}${replacement}${out.slice(i)}`;
    idx = out.indexOf(marker);
  }
  return out;
}

export async function emitSelfContainedStyles(rootDir, libraryDir, targets) {
  const docsPkg = await firstExisting(rootDir, ['apps/docs/package.json']);
  if (!docsPkg) {
    throw new Error('Cannot compile V0 styles.css: apps/docs/package.json not found.');
  }
  const docsRequire = createRequire(docsPkg);
  const twViteRequire = createRequire(docsRequire.resolve('@tailwindcss/vite'));
  const twNode = twViteRequire('@tailwindcss/node');
  const oxide = twViteRequire('@tailwindcss/oxide');

  const themeCssRaw = await fs.readFile(path.join(rootDir, 'src/tokens/theme.css'), 'utf-8');
  const themeCss = themeCssRaw.replace(/^@import\s+"tailwindcss";\s*/m, '');
  const tokensCss = await fs.readFile(path.join(rootDir, 'src/tokens/tokens.css'), 'utf-8');
  const motionCss = await fs.readFile(path.join(rootDir, 'scripts/tokens-motion.css'), 'utf-8');

  const darkMatch = tokensCss.match(/\.dark\s*\{([\s\S]*?)\}/);
  let darkBlock = '';
  if (darkMatch) {
    const kdBody = darkMatch[1].replace(/--([a-zA-Z0-9_-]+)\s*:/g, '--kd-$1:');
    darkBlock = `.dark {\n${kdBody}\n}`;
  }

  const baseDir = path.dirname(docsPkg);
  const candidateSourceDirs = [
    'src/components',
    'src/icons',
    'src/examples',
    'packages/mitosis-compiler/src',
    'apps/docs/.vitepress/theme/components',
    'apps/docs-vue2/src/App.vue',
    'apps/docs-vue2/src/scenarios',
    'apps/docs-angular/src/app',
    'apps/docs-angular/src/scenarios',
  ];
  const sourceDirectives = [];
  for (const rel of candidateSourceDirs) {
    const abs = path.join(rootDir, rel);
    try {
      await fs.access(abs);
      const relFromBase = path.relative(baseDir, abs).split(path.sep).join('/');
      sourceDirectives.push(`@source "${relFromBase}";`);
    } catch {
      // Optional directory
    }
  }
  const sourcesBlock = sourceDirectives.join('\n');

  const unlayeredInput = `@import "tailwindcss/theme.css" prefix(kd);
${SCOPED_RESET_CSS}
${darkBlock}
@import "tailwindcss/utilities.css" prefix(kd) source(none);
${sourcesBlock}
${themeCss}
${PX_THEME_OVERRIDES}
${motionCss}
`;

  const unlayeredCompiler = await twNode.compile(unlayeredInput, {
    base: baseDir,
    onDependency() {},
  });
  const scanner = new oxide.Scanner({ sources: unlayeredCompiler.sources });
  const candidates = scanner.scan();
  const rawUnlayered = unlayeredCompiler.build(candidates);
  const optUnlayered = twNode.optimize(rawUnlayered, { minify: false }).code;
  const stylesCss = unwrapLayerProperties(optUnlayered, null);

  const layeredInput = `@import "tailwindcss/theme.css" layer(komerce) prefix(kd);
@layer komerce {
${SCOPED_RESET_CSS}
${darkBlock}
${motionCss}
}
@import "tailwindcss/utilities.css" layer(komerce) prefix(kd) source(none);
${sourcesBlock}
${themeCss}
${PX_THEME_OVERRIDES}
`;

  const layeredCompiler = await twNode.compile(layeredInput, {
    base: baseDir,
    onDependency() {},
  });
  const rawLayered = layeredCompiler.build(candidates);
  const optLayered = twNode.optimize(rawLayered, { minify: false }).code;
  const stylesLayerCss = unwrapLayerProperties(optLayered, 'komerce');

  const allPackages = [...targets, 'tokens'];
  for (const pkg of allPackages) {
    const pkgDir = path.join(libraryDir, pkg);
    const distDir = path.join(pkgDir, 'dist');
    await fs.writeFile(path.join(distDir, 'styles.css'), stylesCss, 'utf-8');
    await fs.writeFile(path.join(distDir, 'styles.layer.css'), stylesLayerCss, 'utf-8');
    await fs.writeFile(path.join(distDir, 'fonts.css'), FONTS_CSS, 'utf-8');
    // Also place copies at package root for legacy CSS resolvers (e.g. Angular 14 postcss-import) that do not read package.json "exports"
    await fs.writeFile(path.join(pkgDir, 'styles.css'), stylesCss, 'utf-8');
    await fs.writeFile(path.join(pkgDir, 'styles.layer.css'), stylesLayerCss, 'utf-8');
    await fs.writeFile(path.join(pkgDir, 'fonts.css'), FONTS_CSS, 'utf-8');

    const pkgJsonPath = path.join(pkgDir, 'package.json');
    try {
      const pkgJson = JSON.parse(await fs.readFile(pkgJsonPath, 'utf-8'));
      pkgJson.sideEffects = ['./dist/*.css', './*.css'];
      pkgJson.files = ['dist', 'styles.css', 'styles.layer.css', 'fonts.css'];
      const oldExports = pkgJson.exports || {};
      const nextExports = {};
      if (oldExports['.']) nextExports['.'] = oldExports['.'];
      nextExports['./styles.css'] = './dist/styles.css';
      nextExports['./styles.layer.css'] = './dist/styles.layer.css';
      nextExports['./fonts.css'] = './dist/fonts.css';
      for (const [k, v] of Object.entries(oldExports)) {
        if (k === '.' || k === './styles.css' || k === './styles.layer.css' || k === './fonts.css') continue;
        nextExports[k] = v;
      }
      pkgJson.exports = nextExports;
      await fs.writeFile(pkgJsonPath, `${JSON.stringify(pkgJson, null, 2)}\n`, 'utf-8');
    } catch {
      // Ignore if package.json does not exist in a synthetic test fixture
    }
  }
}

