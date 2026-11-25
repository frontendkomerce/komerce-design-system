import ButtonBasicScenario from './scenarios/button/basic.vue';
import buttonBasicCode from './scenarios/button/basic.vue?raw';
import ButtonVariantsScenario from './scenarios/button/variants.vue';
import buttonVariantsCode from './scenarios/button/variants.vue?raw';
import ButtonDisabledScenario from './scenarios/button/disabled.vue';
import buttonDisabledCode from './scenarios/button/disabled.vue?raw';
import ToastBasicScenario from './scenarios/toast/basic.vue';
import toastBasicCode from './scenarios/toast/basic.vue?raw';
import AlertDialogBasicScenario from './scenarios/alert-dialog/basic.vue';
import alertDialogBasicCode from './scenarios/alert-dialog/basic.vue?raw';

export const FRAMEWORKS = [
  { id: 'react', label: 'React 19' },
  { id: 'vue3', label: 'Vue 3' },
  { id: 'vue2', label: 'Vue 2.7' },
  { id: 'svelte', label: 'Svelte 5' },
  { id: 'angular', label: 'Angular 14' },
];

function countComponentProps(rawCode) {
  const importMatch = rawCode.match(/import\s+\{([^}]+)\}\s+from\s+['"]@komerce-design\/vue2['"]/);
  if (!importMatch) return 0;
  const imported = importMatch[1]
    .split(',')
    .map((s) => s.trim())
    .filter((name) => /^[A-Z]/.test(name));

  let totalProps = 0;
  for (const comp of imported) {
    const tagRegex = new RegExp(`<${comp}\\b([\\s\\S]*?)(?:\\/?>)`, 'g');
    let match;
    while ((match = tagRegex.exec(rawCode)) !== null) {
      const attrs = match[1];
      const namedProps = attrs.match(/(?:^|\s)[:@]?[a-zA-Z_][\w-]*\s*=/g) || [];
      totalProps += namedProps.length;
    }
  }
  return totalProps;
}

function createScenario(id, title, relPath, component, rawSource) {
  const code = rawSource.trim();
  const lineCount = code.split(/\r?\n/).length;
  const propCount = countComponentProps(code);
  return { id, title, relPath, component, code, lineCount, propCount };
}

export const SCENARIO_MAP = {
  'button/basic': createScenario(
    'button/basic',
    'Tombol Dasar & Event Handler',
    'src/scenarios/button/basic.vue',
    ButtonBasicScenario,
    buttonBasicCode
  ),
  'button/variants': createScenario(
    'button/variants',
    'Variasi Visual Button',
    'src/scenarios/button/variants.vue',
    ButtonVariantsScenario,
    buttonVariantsCode
  ),
  'button/disabled': createScenario(
    'button/disabled',
    'Tombol Nonaktif (Disabled)',
    'src/scenarios/button/disabled.vue',
    ButtonDisabledScenario,
    buttonDisabledCode
  ),
  'toast/basic': createScenario(
    'toast/basic',
    'Pemicu Toast (Top-Right Viewport)',
    'src/scenarios/toast/basic.vue',
    ToastBasicScenario,
    toastBasicCode
  ),
  'alert-dialog/basic': createScenario(
    'alert-dialog/basic',
    'Pemicu AlertDialog (Focus Trap & Escape)',
    'src/scenarios/alert-dialog/basic.vue',
    AlertDialogBasicScenario,
    alertDialogBasicCode
  ),
};

export function slugifyId(id) {
  return String(id || '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

export function parseRoute(pathname) {
  const stripped = pathname
    .replace(/\/index\.html$/, '')
    .replace(/\.html$/, '')
    .replace(/\/+$/, '');

  const probeMatch = stripped.match(/^\/vue2\/probe\/(clean|hostile)$/);
  if (probeMatch) {
    return {
      mode: 'probe',
      probeMode: probeMatch[1],
      slug: null,
      scenarioId: null,
      subpath: `probe/${probeMatch[1]}`,
    };
  }

  if (!stripped || stripped === '/vue2') {
    return {
      mode: 'home',
      probeMode: null,
      slug: null,
      scenarioId: null,
      subpath: '',
    };
  }

  const fsMatch = stripped.match(/^\/vue2\/scenarios\/([^/]+\/[^/]+)$/);
  if (fsMatch) {
    return {
      mode: 'fullscreen',
      probeMode: null,
      slug: null,
      scenarioId: fsMatch[1],
      subpath: `scenarios/${fsMatch[1]}`,
    };
  }

  const compMatch = stripped.match(/^\/vue2\/components\/([^/]+)$/);
  if (compMatch) {
    return {
      mode: 'component',
      probeMode: null,
      slug: compMatch[1],
      scenarioId: null,
      subpath: `components/${compMatch[1]}`,
    };
  }

  return {
    mode: 'home',
    probeMode: null,
    slug: null,
    scenarioId: null,
    subpath: '',
  };
}
