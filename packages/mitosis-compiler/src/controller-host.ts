import type { CompiledArtifact, TargetFramework } from './types.js';
import { extractPropsInterfaceInfo } from './adapter-svelte.js';
export { controllerSpecName } from './controller-spec.js';
import { buildVue2Host, buildVue3Host, renameVue2View } from './host-vue.js';
import { buildSvelteHost, collectNamedSlots, renameSvelteView } from './host-svelte.js';
import { buildAngularHost, renameAngularView } from './host-angular.js';

/**
 * Non-React targets cannot reassign `props` the way the React adapter does, because their
 * templates call prop handlers directly. Components that import `bindControllerProps` therefore
 * compile to a thin host (public name) that owns controller state and renders the Mitosis
 * output renamed to `<Name>View`.
 */
export function needsControllerHost(source: string): boolean {
  return /import\s*\{[^}]*\bbindControllerProps\b[^}]*\}\s*from\s*['"]\.\/utils['"]/.test(source);
}

/** Splits a controller-backed artifact into `<Name>View` plus a host; other artifacts pass through. */
export function withControllerHost(
  art: CompiledArtifact,
  componentName: string,
  source: string
): CompiledArtifact[] {
  if (!needsControllerHost(source)) return [art];
  const info = extractPropsInterfaceInfo(source);
  const propNames = info?.publicKeys ?? [];
  if (!info || propNames.length === 0) return [art];
  const host = (fileName: string, code: string): CompiledArtifact => ({ target: art.target as TargetFramework, fileName, code });
  switch (art.target) {
    case 'vue2':
      return [
        { ...art, fileName: `${componentName}View.vue`, code: renameVue2View(art.code, componentName) },
        host(`${componentName}.vue`, buildVue2Host(componentName, propNames, info)),
      ];
    case 'vue3':
      return [{ ...art, fileName: `${componentName}View.vue` }, host(`${componentName}.vue`, buildVue3Host(componentName, propNames, info))];
    case 'svelte': {
      const namedSlots = collectNamedSlots(art.code);
      return [
        { ...art, fileName: `${componentName}View.svelte`, code: renameSvelteView(art.code, namedSlots) },
        host(`${componentName}.svelte`, buildSvelteHost(componentName, namedSlots, propNames.includes('id'), info)),
      ];
    }
    case 'angular':
      return [
        { ...art, fileName: `${componentName}View.ts`, code: renameAngularView(art.code, componentName, source) },
        host(`${componentName}.ts`, buildAngularHost(componentName, art.code, propNames, info)),
      ];
    default:
      return [art];
  }
}
