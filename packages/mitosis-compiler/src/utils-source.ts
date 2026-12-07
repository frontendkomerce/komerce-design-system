import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const CORE_MODULE_FILES = [
  'core-a11y.ts',
  'core-url.ts',
  'core-floating.ts',
  'core-floating-dom.ts',
  'core-modal.ts',
  'core-collection.ts',
  'core-overlay.ts',
  'core-tooltip.ts',
  'core-toaster.ts',
  'core-date.ts',
  'core-form.ts',
  'core-file.ts',
  'core-table.ts',
  'core-chart.ts',
  'core-virtual.ts',
  'core-chart-series.ts',
  'core-chart-table.ts',
  'core-icons.ts',
  'core-views.ts',
  'core-views-date.ts',
  'core-views-time.ts',
  'core-views-nav.ts',
  'core-views-data.ts',
  'core-controller.ts',
  'core-controller-choice.ts',
  'core-controller-file.ts',
  'core-controller-date.ts',
  'core-controller-time.ts',
  'core-controller-toast.ts',
];

let cachedUtilsSource: string | null = null;

function resolveCoreDir(): string | null {
  const dirs = [
    path.resolve(__dirname, '../src'),
    path.resolve(process.cwd(), 'packages/mitosis-compiler/src'),
  ];
  for (const dir of dirs) {
    if (fs.existsSync(path.join(dir, 'core-a11y.ts'))) return dir;
  }
  return null;
}

/** Returns each Tier 1 core module verbatim from `packages/mitosis-compiler/src/` in DAG order (fail-fast on missing file). */
export function getCoreModules(): Array<{ fileName: string; code: string }> {
  const coreDir = resolveCoreDir();
  if (!coreDir) throw new Error('Canonical core modules directory not found');
  return CORE_MODULE_FILES.map((fileName) => {
    const filePath = path.join(coreDir, fileName);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing canonical core module: ${fileName} (expected in ${coreDir})`);
    }
    return { fileName, code: fs.readFileSync(filePath, 'utf8') };
  });
}

/** Returns a thin re-export barrel for modular `library/<target>/dist/utils.ts`. */
export function getUtilsBarrelSource(): string {
  return CORE_MODULE_FILES.map((file) => `export * from './${file.replace(/\.ts$/, '.js')}';`).join('\n') + '\n';
}

export function getUtilsSource(): string {
  if (cachedUtilsSource) return cachedUtilsSource;
  const coreDir = resolveCoreDir();
  if (coreDir) {
    const chunks: string[] = [];
    for (const file of CORE_MODULE_FILES) {
      const filePath = path.join(coreDir, file);
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, 'utf8');
      const stripped = raw.replace(/^import\s+[\s\S]*?from\s+['"]\.\/core-[^'"]+['"];?\s*$/gm, '').trim();
      chunks.push(stripped);
    }
    cachedUtilsSource = chunks.join('\n\n') + '\n';
    return cachedUtilsSource;
  }
  const fallback = path.resolve(process.cwd(), 'src/components/utils.ts');
  if (fs.existsSync(fallback)) {
    cachedUtilsSource = fs.readFileSync(fallback, 'utf8');
    return cachedUtilsSource;
  }
  throw new Error('Canonical utils source modules not found');
}

let cachedReactRuntimeSource: string | null = null;
let cachedVue3RuntimeSource: string | null = null;
let cachedVue2RuntimeSource: string | null = null;

function resolveCompilerSrcDir(): string | null {
  const dirs = [
    path.resolve(__dirname, '../src'),
    path.resolve(process.cwd(), 'packages/mitosis-compiler/src'),
  ];
  for (const dir of dirs) {
    if (fs.existsSync(path.join(dir, 'runtime-react.ts'))) return dir;
  }
  return null;
}

function readVueRuntimeWithShared(srcDir: string, fileName: string): string {
  const sharedPath = path.join(srcDir, 'runtime-vue-shared.ts');
  const sharedRaw = fs.existsSync(sharedPath)
    ? fs.readFileSync(sharedPath, 'utf8').trim() + '\n\n'
    : '';
  const targetRaw = fs
    .readFileSync(path.join(srcDir, fileName), 'utf8')
    .replace(/^import\s+[\s\S]*?from\s+['"]\.\/runtime-vue-shared\.js['"];?\s*$/gm, '')
    .replace(/^import\s+[\s\S]*?from\s+['"]\.\/core-[^'"]+['"];?\s*$/gm, '')
    .trim();
  return (sharedRaw + targetRaw).replace(/from\s+['"]\.\/core-[^'"]+['"]/g, "from './utils.ts'");
}

export function getReactRuntimeSource(): string {
  if (cachedReactRuntimeSource) return cachedReactRuntimeSource;
  const srcDir = resolveCompilerSrcDir();
  if (!srcDir) throw new Error('Canonical runtime-react.ts source not found');
  const raw = fs.readFileSync(path.join(srcDir, 'runtime-react.ts'), 'utf8');
  cachedReactRuntimeSource = raw.replace(/from\s+['"]\.\/core-[^'"]+['"]/g, "from './utils.ts'");
  return cachedReactRuntimeSource;
}

export function getVue3RuntimeSource(): string {
  if (cachedVue3RuntimeSource) return cachedVue3RuntimeSource;
  const srcDir = resolveCompilerSrcDir();
  if (!srcDir) throw new Error('Canonical runtime-vue3.ts source not found');
  const rewritten = readVueRuntimeWithShared(srcDir, 'runtime-vue3.ts');
  cachedVue3RuntimeSource =
    `import { shallowRef, onScopeDispose } from 'vue';\n\n` +
    rewritten +
    `\n\nexport const { useForm, useFormField, useTable, useOverlay } = createVue3Runtime({\n` +
    `  shallowRef,\n` +
    `  onScopeDispose,\n` +
    `});\n`;
  return cachedVue3RuntimeSource;
}

export function getVue2RuntimeSource(): string {
  if (cachedVue2RuntimeSource) return cachedVue2RuntimeSource;
  const srcDir = resolveCompilerSrcDir();
  if (!srcDir) throw new Error('Canonical runtime-vue2.ts source not found');
  const rewritten = readVueRuntimeWithShared(srcDir, 'runtime-vue2.ts');
  cachedVue2RuntimeSource =
    `import Vue from 'vue';\n\n` +
    rewritten +
    `\n\nexport const { useForm, useFormField, useTable, useOverlay } = createVue2Runtime({\n` +
    `  observable: <T>(state: T): T => Vue.observable(state),\n` +
    `});\n`;
  return cachedVue2RuntimeSource;
}
