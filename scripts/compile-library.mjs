#!/usr/bin/env node
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  emitTokensPackage,
  emitReactPackage,
  emitSfcWrapperPackage,
  emitAngularPackage,
  emitSelfContainedStyles,
} from './emit-library-dist.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultRootDir = path.resolve(__dirname, '..');

export const TARGETS = ['react', 'vue3', 'svelte', 'vue2', 'angular'];

async function loadCompiler(rootDir) {
  try {
    return await import('@km-design-system/mitosis-compiler');
  } catch {
    const fallback = path.resolve(rootDir, 'packages/mitosis-compiler/dist/index.js');
    return await import(fallback);
  }
}

async function readDirSafe(dir) {
  try {
    return await fs.readdir(dir);
  } catch {
    return [];
  }
}

async function collectLiteFiles(componentsDir, iconsDir) {
  const compFiles = (await readDirSafe(componentsDir))
    .filter((f) => f.endsWith('.lite.tsx'))
    .map((f) => ({ name: f.replace(/\.lite\.tsx$/, ''), filePath: path.join(componentsDir, f) }));

  const iconFiles = (await readDirSafe(iconsDir))
    .filter((f) => f.endsWith('.lite.tsx'))
    .map((f) => ({ name: f.replace(/\.lite\.tsx$/, ''), filePath: path.join(iconsDir, f) }));

  return [...compFiles, ...iconFiles].sort((a, b) => a.name.localeCompare(b.name));
}

async function copyFileSafe(src, dest) {
  try {
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.copyFile(src, dest);
  } catch {
    // Ignore missing optional file
  }
}

function addJsExtensionToRelativeImports(code) {
  return code.replace(
    /(\b(?:from|import)\s*["'])(\.\.?\/[^"']+?)(["'])/g,
    (full, prefix, spec, quote) => {
      if (/\.(?:js|mjs|cjs|json|css)$/.test(spec)) return full;
      return `${prefix}${spec}.js${quote}`;
    }
  );
}

export function collectExportedTypeNames(source) {
  return new Set(
    [...source.matchAll(/^\s*export\s+(?:interface|type)\s+([A-Za-z_$][A-Za-z0-9_$]*)\b/gm)].map((m) => m[1])
  );
}

export async function compileLibrary({ rootDir = defaultRootDir, quiet = false } = {}) {
  const componentsDir = path.resolve(rootDir, 'src/components');
  const iconsDir = path.resolve(rootDir, 'src/icons');
  const tokensDir = path.resolve(rootDir, 'src/tokens');
  const utilsSrcFile = path.resolve(componentsDir, 'utils.ts');
  const libraryDir = path.resolve(rootDir, 'library');

  if (!quiet) {
    console.log('[compile-library] Compiling root src/ into library/{tokens,react,vue3,svelte,vue2,angular}...');
  }

  const {
    compileMitosis,
    extractPropsInterfaceInfo,
    getCoreModules,
    getUtilsBarrelSource,
    getUtilsSource,
    getReactRuntimeSource,
    getVue3RuntimeSource,
    getVue2RuntimeSource,
    getKdBindFieldSource,
  } = await loadCompiler(rootDir);
  const entries = await collectLiteFiles(componentsDir, iconsDir);
  const utilsContent = getUtilsSource ? getUtilsSource() : await fs.readFile(utilsSrcFile, 'utf-8');
  if (getUtilsSource) {
    await fs.writeFile(utilsSrcFile, utilsContent, 'utf-8');
  }
  const exportedTypes = collectExportedTypeNames(utilsContent);
  const sfcTypeBlocks = [];
  const sfcUtilsTypes = new Set();
  const entryTypes = new Map();

  const reactStageDir = path.join(libraryDir, 'react', '.tmp-src');
  await fs.rm(reactStageDir, { recursive: true, force: true });
  await fs.mkdir(reactStageDir, { recursive: true });

  await Promise.all(TARGETS.map(async (target) => {
    const distDir = path.join(libraryDir, target, 'dist');
    await fs.rm(distDir, { recursive: true, force: true });
    await fs.mkdir(distDir, { recursive: true });
  }));
  const tokensDistDir = path.join(libraryDir, 'tokens', 'dist');
  await fs.rm(tokensDistDir, { recursive: true, force: true });
  await fs.mkdir(tokensDistDir, { recursive: true });

  const compiledEntries = await Promise.all(entries.map(async ({ name, filePath }) => {
    const source = await fs.readFile(filePath, 'utf-8');
    const result = await compileMitosis({
      componentName: name,
      source,
      targets: TARGETS,
      normalize: true,
    });
    return { name, source, result };
  }));
  const artifactWrites = [];
  for (const { name, source, result } of compiledEntries) {
    const info = extractPropsInterfaceInfo ? extractPropsInterfaceInfo(source) : null;
    if (info) {
      const uniqueTypes = [info.interfaceName, ...info.auxNames].filter((t) => !exportedTypes.has(t));
      uniqueTypes.forEach((t) => exportedTypes.add(t));
      entryTypes.set(name, uniqueTypes);
      info.utilsTypeImports.forEach((t) => sfcUtilsTypes.add(t));
      const decls = info.declarationBlock
        .split('\n\n')
        .filter((b) => uniqueTypes.some((t) => new RegExp(`^export\\s+(?:interface|type)\\s+${t}\\b`).test(b)));
      if (decls.length > 0) sfcTypeBlocks.push(decls.join('\n\n'));
    }

    if (!result.success) {
      const msg = (result.errors || []).map((e) => `[${e.target}] ${e.message}`).join('; ');
      throw new Error(`Failed to compile ${name}: ${msg}`);
    }

    for (const art of result.artifacts) {
      if (art.target === 'react') {
        artifactWrites.push(fs.writeFile(
          path.join(reactStageDir, art.fileName),
          addJsExtensionToRelativeImports(art.code),
          'utf-8'
        ));
      } else {
        artifactWrites.push(fs.writeFile(path.join(libraryDir, art.target, 'dist', art.fileName), art.code, 'utf-8'));
      }
    }
  }
  await Promise.all(artifactWrites);

  const coreModules = getCoreModules ? getCoreModules() : null;
  const utilsBarrelContent = getUtilsBarrelSource ? getUtilsBarrelSource() : utilsContent;
  const writes = [];
  for (const target of TARGETS) {
    const outDir = target === 'react' ? reactStageDir : path.join(libraryDir, target, 'dist');
    if (coreModules) {
      for (const mod of coreModules) {
        writes.push(fs.writeFile(path.join(outDir, mod.fileName), mod.code, 'utf-8'));
      }
      writes.push(fs.writeFile(path.join(outDir, 'utils.ts'), utilsBarrelContent, 'utf-8'));
    } else {
      writes.push(fs.writeFile(path.join(outDir, 'utils.ts'), utilsContent, 'utf-8'));
    }
  }
  await Promise.all(writes);

  await Promise.all(['tokens.json', 'theme.css', 'tokens.css', 'tokens.ts'].map((tokenFile) => copyFileSafe(
    path.join(tokensDir, tokenFile),
    path.join(libraryDir, 'tokens', 'dist', tokenFile)
  )));
  const motionCssPath = path.resolve(rootDir, 'scripts/tokens-motion.css');
  try {
    const motionCss = await fs.readFile(motionCssPath, 'utf-8');
    await fs.appendFile(path.join(libraryDir, 'tokens', 'dist', 'tokens.css'), `\n${motionCss}`, 'utf-8');
  } catch {
    // Ignore missing optional motion CSS
  }

  await fs.writeFile(
    path.join(reactStageDir, 'runtime.ts'),
    getReactRuntimeSource().replace(/from '\.\/utils\.ts'/g, "from './utils.js'"),
    'utf-8'
  );
  await fs.writeFile(
    path.join(libraryDir, 'vue3/dist/runtime.ts'),
    getVue3RuntimeSource().replace(/from '\.\/utils\.ts'/g, "from './utils'"),
    'utf-8'
  );
  await fs.writeFile(
    path.join(libraryDir, 'vue2/dist/runtime.ts'),
    getVue2RuntimeSource().replace(/from '\.\/utils\.ts'/g, "from './utils'"),
    'utf-8'
  );

  const typeSpec = (name) => (entryTypes.get(name) || []).map((t) => `, type ${t}`).join('');
  const sfcTypeImport = sfcUtilsTypes.size ? `import type { ${[...sfcUtilsTypes].join(', ')} } from './utils';\n` : '';
  const sfcTypeSection = sfcTypeBlocks.length ? `\n${sfcTypeImport}${sfcTypeBlocks.join('\n\n')}\n` : '';

  const reactExports = entries.map(({ name }) => `export { default as ${name}${typeSpec(name)} } from './${name}.js';`).join('\n');
  await fs.writeFile(path.join(reactStageDir, 'index.ts'), `${reactExports}\nexport * from './utils.js';\nexport * from './runtime.js';\n`, 'utf-8');

  const vue3Exports = entries.map(({ name }) => `export { default as ${name} } from './${name}.vue';`).join('\n');
  await fs.writeFile(path.join(libraryDir, 'vue3/dist/index.ts'), `${vue3Exports}\nexport * from './utils';\nexport * from './runtime';${sfcTypeSection}`, 'utf-8');

  const svelteExports = entries.map(({ name }) => `export { default as ${name} } from './${name}.svelte';`).join('\n');
  await fs.writeFile(path.join(libraryDir, 'svelte/dist/index.ts'), `${svelteExports}\nexport * from './utils';${sfcTypeSection}`, 'utf-8');

  const vue2Exports = entries.map(({ name }) => `export { default as ${name} } from './${name}.vue';`).join('\n');
  await fs.writeFile(path.join(libraryDir, 'vue2/dist/index.ts'), `${vue2Exports}\nexport * from './utils';\nexport * from './runtime';${sfcTypeSection}`, 'utf-8');

  const angularExports = (await Promise.all(entries.map(async ({ name }) => {
    const ngCode = await fs.readFile(path.join(libraryDir, `angular/dist/${name}.ts`), 'utf-8');
    const slotDirs = [...ngCode.matchAll(/export\s+class\s+([A-Za-z0-9_$]+Slot)\b/g)].map((m) => m[1]);
    const slotSpec = slotDirs.length > 0 ? `, ${slotDirs.join(', ')}` : '';
    return `export { default as ${name}, ${name}Module${slotSpec}${typeSpec(name)} } from './${name}';`;
  }))).join('\n');

  const allNames = entries.map((e) => e.name);
  const groupDefs = [
    ['KdCardModule', (n) => /^Card($|Header$|Footer$)/.test(n)],
    ['KdDialogModule', (n) => n.startsWith('Dialog')],
    ['KdTableModule', (n) => /^(Table|Pagination$)/.test(n)],
    ['KdTabsModule', (n) => n.startsWith('Tab')],
    ['KdChartModule', (n) => n.startsWith('Chart')],
    ['KdMenuModule', (n) => n.startsWith('Menu')],
    ['KdListModule', (n) => n.startsWith('List')],
    ['KdSidebarModule', (n) => n.startsWith('Sidebar')],
    ['KdTopbarModule', (n) => n.startsWith('Topbar')],
    ['KdStepperModule', (n) => n.startsWith('Stepper')],
    ['KdBreadcrumbModule', (n) => n.startsWith('Breadcrumb')],
    ['KdToastModule', (n) => n.startsWith('Toast')],
    ['KdFormModule', (n) => /^(Input|DatePicker$|TimePicker$|Checkbox$|RadioButton$|SwitchButton$|Slider$)/.test(n)],
  ];
  const kdBindFieldSource = getKdBindFieldSource();
  await fs.writeFile(path.join(libraryDir, 'angular/dist/KdBindField.ts'), kdBindFieldSource, 'utf-8');

  const kdModuleImports = allNames.map((n) => `import { ${n}Module } from './${n}';`).join('\n');
  const kdGroupClasses = groupDefs
    .map(([modName, pred]) => {
      const mods = allNames.filter(pred).map((n) => `${n}Module`);
      if (mods.length === 0) return '';
      if (modName === 'KdFormModule') mods.push('KdBindFieldModule');
      return `@NgModule({\n  imports: [${mods.join(', ')}],\n  exports: [${mods.join(', ')}],\n})\nexport class ${modName} {}\n`;
    })
    .filter(Boolean)
    .join('\n');
  const allModsList = [...allNames.map((n) => `${n}Module`), 'KdBindFieldModule'].join(', ');
  const kdModulesSource = `import { NgModule } from '@angular/core';\nimport { KdBindFieldModule } from './KdBindField';\n${kdModuleImports}\n\n${kdGroupClasses}\n@NgModule({\n  imports: [${allModsList}],\n  exports: [${allModsList}],\n})\nexport class KomerceDesignModule {}\n`;
  await fs.writeFile(path.join(libraryDir, 'angular/dist/KdModules.ts'), kdModulesSource, 'utf-8');
  await fs.writeFile(path.join(libraryDir, 'angular/dist/index.ts'), `${angularExports}\nexport * from './KdBindField';\nexport * from './KdModules';\nexport * from './utils';\n`, 'utf-8');

  await emitTokensPackage(rootDir, tokensDistDir);
  await emitReactPackage(rootDir, reactStageDir, path.join(libraryDir, 'react/dist'));
  await fs.rm(reactStageDir, { recursive: true, force: true });
  await emitSfcWrapperPackage(rootDir, path.join(libraryDir, 'vue3/dist'), '.vue');
  await emitSfcWrapperPackage(rootDir, path.join(libraryDir, 'svelte/dist'), '.svelte');
  await emitSfcWrapperPackage(rootDir, path.join(libraryDir, 'vue2/dist'), '.vue');
  await emitAngularPackage(rootDir, path.join(libraryDir, 'angular/dist'));
  await emitSelfContainedStyles(rootDir, libraryDir, TARGETS);

  const srcIndex = `export * from './components/utils.js';\nexport * from './tokens/tokens.js';\n`;
  await fs.writeFile(path.resolve(rootDir, 'src/index.ts'), srcIndex, 'utf-8');

  if (!quiet) {
    console.log(`[compile-library] Compiled ${entries.length} components across ${TARGETS.length} framework packages in library/*.`);
  }
  return { count: entries.length, targets: TARGETS };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  compileLibrary().catch((err) => {
    console.error('[compile-library] Error:', err);
    process.exit(1);
  });
}
