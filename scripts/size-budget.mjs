/**
 * Size budget gate: gzip size of every compiled component module (View + controller host,
 * shared utils and framework runtimes excluded) for the 5 library targets, plus the full
 * React bundle of Button and DatePicker (esbuild, react external).
 * Usage: node scripts/size-budget.mjs [--update]   Baseline: scripts/size-budget.json
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LIB = join(ROOT, 'library');
const BASELINE = join(ROOT, 'scripts/size-budget.json');
const TOLERANCE = 1.1;
const SLACK_BYTES = 200;
const compilerRequire = createRequire(join(ROOT, 'packages/mitosis-compiler/package.json'));
const docsRequire = createRequire(join(ROOT, 'tools/toolchain/package.json'));

const gz = (code) => gzipSync(Buffer.from(code)).length;
const componentNames = () => readdirSync(join(ROOT, 'src/components')).filter((f) => f.endsWith('.lite.tsx')).map((f) => f.replace('.lite.tsx', ''));
const filesFor = (dir, name, ext) => [`${name}View${ext}`, `${name}${ext}`].map((f) => join(dir, f)).filter(existsSync);

async function loaders() {
  const ts = compilerRequire('typescript');
  const vue3 = compilerRequire('@vue/compiler-sfc');
  const svelte = compilerRequire('svelte/compiler');
  const vue2 = docsRequire('vue2/compiler-sfc');
  const { vue2SfcToModule } = await import(pathToFileURL(join(ROOT, 'scripts/framework-builds.mjs')).href);
  const stripTs = (code) => ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: true } }).outputText;
  return {
    react: (file) => readFileSync(file, 'utf8'),
    angular: (file) => readFileSync(file, 'utf8'),
    vue2: (file) => vue2SfcToModule(readFileSync(file, 'utf8'), file, vue2),
    vue3: (file) => {
      const { descriptor } = vue3.parse(readFileSync(file, 'utf8'), { filename: file });
      return stripTs(vue3.compileScript(descriptor, { id: file, inlineTemplate: true }).content);
    },
    svelte: async (file) => {
      const pre = await svelte.preprocess(readFileSync(file, 'utf8'), { script: ({ content }) => ({ code: stripTs(content) }) });
      return svelte.compile(pre.code, { generate: 'client', filename: file }).js.code;
    },
  };
}

const TARGET_FILES = { react: ['react/dist', '.js'], vue3: ['vue3/dist', '.vue'], vue2: ['vue2/dist', '.vue'], svelte: ['svelte/dist', '.svelte'], angular: ['angular/dist', '.js'] };

async function measureModules() {
  const load = await loaders();
  const jobs = componentNames().flatMap((name) => Object.entries(TARGET_FILES).map(([target, [dir, ext]]) => ({
    name,
    target,
    files: filesFor(join(LIB, dir), name, ext),
  })));
  const measured = await Promise.all(jobs.map(async ({ name, target, files }) => {
    const contents = await Promise.all(files.map((file) => load[target](file)));
    return { name, target, total: contents.reduce((sum, content) => sum + gz(content), 0) };
  }));
  const sizes = {};
  for (const name of componentNames()) sizes[name] = {};
  for (const { name, target, total } of measured) sizes[name][target] = total;
  return sizes;
}

async function measureReactBundles() {
  const esbuild = docsRequire('esbuild');
  const out = {};
  const bundles = await Promise.all(['Button', 'DatePicker'].map(async (name) => ({
    name,
    res: await esbuild.build({
      stdin: { contents: `export { ${name} } from ${JSON.stringify(join(LIB, 'react/dist/index.js'))};`, resolveDir: ROOT },
      bundle: true, minify: true, format: 'esm', write: false, logLevel: 'silent',
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    }),
  })));
  for (const { name, res } of bundles) out[`react-bundle:${name}`] = gz(res.outputFiles[0].text);
  return out;
}

function compare(current, baseline) {
  const over = [];
  for (const [name, byTarget] of Object.entries(current.modules)) {
    for (const [target, size] of Object.entries(byTarget)) {
      const base = baseline.modules?.[name]?.[target];
      if (base !== undefined && size > base * TOLERANCE + SLACK_BYTES) over.push(`${name} [${target}] ${size} B gz > budget ${Math.round(base * TOLERANCE + SLACK_BYTES)} B`);
    }
  }
  for (const [key, size] of Object.entries(current.bundles)) {
    const base = baseline.bundles?.[key];
    if (base !== undefined && size > base * TOLERANCE + SLACK_BYTES) over.push(`${key} ${size} B gz > budget ${Math.round(base * TOLERANCE + SLACK_BYTES)} B`);
  }
  return over;
}

async function main() {
  const current = { modules: await measureModules(), bundles: await measureReactBundles() };
  if (process.argv.includes('--update') || !existsSync(BASELINE)) {
    writeFileSync(BASELINE, `${JSON.stringify(current, null, 2)}\n`);
    console.log(`[size-budget] baseline written: ${Object.keys(current.modules).length} components, bundles ${JSON.stringify(current.bundles)}`);
    return;
  }
  const over = compare(current, JSON.parse(readFileSync(BASELINE, 'utf8')));
  over.forEach((line) => console.error(`OVER ${line}`));
  console.log(`[size-budget] ${Object.keys(current.modules).length} components x 5 targets checked, ${over.length} over budget; bundles ${JSON.stringify(current.bundles)}`);
  if (over.length > 0) process.exit(1);
}

main().catch((err) => { console.error(err.stack || err); process.exit(1); });
