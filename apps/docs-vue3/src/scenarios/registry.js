import ButtonBasicScenario from './button/basic.vue';
import buttonBasicRaw from './button/basic.vue?raw';
import ButtonVariantsScenario from './button/variants.vue';
import buttonVariantsRaw from './button/variants.vue?raw';
import ButtonDisabledScenario from './button/disabled.vue';
import buttonDisabledRaw from './button/disabled.vue?raw';
import ToastBasicScenario from './toast/basic.vue';
import toastBasicRaw from './toast/basic.vue?raw';
import AlertDialogBasicScenario from './alert-dialog/basic.vue';
import alertDialogBasicRaw from './alert-dialog/basic.vue?raw';

export const FRAMEWORKS = [
  { id: 'react', label: 'React 19' },
  { id: 'vue3', label: 'Vue 3' },
  { id: 'vue2', label: 'Vue 2.7' },
  { id: 'svelte', label: 'Svelte 5' },
  { id: 'angular', label: 'Angular 14' },
];

function countLibraryProps(source, primaryTag) {
  const tplMatch = source.match(/<template>([\s\S]*?)<\/template>/);
  if (!tplMatch) return 0;
  const tpl = tplMatch[1];
  const tagRegex = new RegExp(`<${primaryTag}\\b([^>]*?)\\/?>`, 'g');
  let totalProps = 0;
  let match;
  while ((match = tagRegex.exec(tpl)) !== null) {
    const attrsChunk = match[1].trim();
    if (!attrsChunk) continue;
    const attrMatches = attrsChunk.match(/(?:[:@]?[a-zA-Z0-9_-]+(?:="[^"]*"|='[^']*')?)/g);
    if (attrMatches) {
      totalProps += attrMatches.filter((a) => !a.startsWith('data-testid')).length;
    }
  }
  return totalProps;
}

function createScenarioEntry(title, relPath, component, rawCode, primaryTag) {
  const code = rawCode.trim();
  const lineCount = code.split(/\r?\n/).length;
  const propCount = countLibraryProps(code, primaryTag);
  return { title, relPath, component, code, lineCount, propCount };
}

export const SCENARIO_MAP = {
  'button/basic': createScenarioEntry(
    'Tombol Dasar & Event Handler',
    'src/scenarios/button/basic.vue',
    ButtonBasicScenario,
    buttonBasicRaw,
    'Button'
  ),
  'button/variants': createScenarioEntry(
    'Varian Tombol',
    'src/scenarios/button/variants.vue',
    ButtonVariantsScenario,
    buttonVariantsRaw,
    'Button'
  ),
  'button/disabled': createScenarioEntry(
    'Tombol Nonaktif (Disabled)',
    'src/scenarios/button/disabled.vue',
    ButtonDisabledScenario,
    buttonDisabledRaw,
    'Button'
  ),
  'toast/basic': createScenarioEntry(
    'Pemicu Toast (Top-Right Viewport)',
    'src/scenarios/toast/basic.vue',
    ToastBasicScenario,
    toastBasicRaw,
    'Toast'
  ),
  'alert-dialog/basic': createScenarioEntry(
    'Pemicu AlertDialog (Focus Trap & Escape)',
    'src/scenarios/alert-dialog/basic.vue',
    AlertDialogBasicScenario,
    alertDialogBasicRaw,
    'AlertDialog'
  ),
};

export function parseRoute(pathname) {
  const trimmed = (pathname || '/vue3/').replace(/\/+$/, '');
  if (!trimmed || trimmed === '/vue3') {
    return { mode: 'home', slug: null, scenarioId: null, subpath: '' };
  }
  const fsMatch = trimmed.match(/^\/vue3\/scenarios\/([^/]+\/[^/]+)$/);
  if (fsMatch) {
    return {
      mode: 'fullscreen',
      slug: null,
      scenarioId: fsMatch[1],
      subpath: `scenarios/${fsMatch[1]}`,
    };
  }
  const compMatch = trimmed.match(/^\/vue3\/components\/([^/]+)$/);
  if (compMatch) {
    return {
      mode: 'component',
      slug: compMatch[1],
      scenarioId: null,
      subpath: `components/${compMatch[1]}`,
    };
  }
  return { mode: 'home', slug: null, scenarioId: null, subpath: '' };
}
