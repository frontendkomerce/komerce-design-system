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
