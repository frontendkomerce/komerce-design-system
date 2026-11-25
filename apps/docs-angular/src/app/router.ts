import buttonBasicCode from '!!raw-loader!../scenarios/button/basic.component.ts';
import buttonVariantsCode from '!!raw-loader!../scenarios/button/variants.component.ts';
import buttonDisabledCode from '!!raw-loader!../scenarios/button/disabled.component.ts';
import toastBasicCode from '!!raw-loader!../scenarios/toast/basic.component.ts';
import alertDialogBasicCode from '!!raw-loader!../scenarios/alert-dialog/basic.component.ts';

export interface ScenarioMeta {
  id: string;
  title: string;
  relPath: string;
  code: string;
  lineCount: number;
  propCount: number;
}

export interface ParsedRoute {
  mode: 'home' | 'component' | 'fullscreen';
  slug: string | null;
  scenarioId: string | null;
  subpath: string;
}

export const FRAMEWORKS = [
  { id: 'react', label: 'React 19' },
  { id: 'vue3', label: 'Vue 3' },
  { id: 'vue2', label: 'Vue 2.7' },
  { id: 'svelte', label: 'Svelte 5' },
  { id: 'angular', label: 'Angular 14' },
];

function countComponentProps(rawCode: string): number {
  const tagRegex = /<kd-[a-z0-9-]+\b([\s\S]*?)(?:\/?>)/g;
  let totalProps = 0;
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(rawCode)) !== null) {
    const attrs = match[1];
    const namedProps = attrs.match(/(?:^|\s)(?:\[[a-zA-Z_][\w-]*\]|\([a-zA-Z_][\w-]*\)|[a-zA-Z_][\w-]*)\s*=/g) || [];
    totalProps += namedProps.length;
  }
  return totalProps;
}

function createScenario(id: string, title: string, relPath: string, rawSource: string): ScenarioMeta {
  const code = rawSource.trim();
  const lineCount = code.split(/\r?\n/).length;
  const propCount = countComponentProps(code);
  return { id, title, relPath, code, lineCount, propCount };
}

export const SCENARIO_MAP: Record<string, ScenarioMeta> = {
  'button/basic': createScenario(
    'button/basic',
    'Tombol Dasar & Event Handler',
    'src/scenarios/button/basic.component.ts',
    buttonBasicCode
  ),
  'button/variants': createScenario(
    'button/variants',
    'Variasi Visual Button',
    'src/scenarios/button/variants.component.ts',
    buttonVariantsCode
  ),
  'button/disabled': createScenario(
    'button/disabled',
    'Tombol Nonaktif (Disabled)',
    'src/scenarios/button/disabled.component.ts',
    buttonDisabledCode
  ),
  'toast/basic': createScenario(
    'toast/basic',
    'Pemicu Toast (Top-Right Viewport)',
    'src/scenarios/toast/basic.component.ts',
    toastBasicCode
  ),
  'alert-dialog/basic': createScenario(
    'alert-dialog/basic',
    'Pemicu AlertDialog (Focus Trap & Escape)',
    'src/scenarios/alert-dialog/basic.component.ts',
    alertDialogBasicCode
  ),
};

export function slugifyId(id: string): string {
  return String(id || '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

export function parseRoute(pathname: string): ParsedRoute {
  const stripped = pathname
    .replace(/\/index\.html$/, '')
    .replace(/\.html$/, '')
    .replace(/\/+$/, '');

  if (!stripped || stripped === '/angular') {
    return { mode: 'home', slug: null, scenarioId: null, subpath: '' };
  }

  const fsMatch = stripped.match(/^\/angular\/scenarios\/([^/]+\/[^/]+)$/);
  if (fsMatch) {
    return {
      mode: 'fullscreen',
      slug: null,
      scenarioId: fsMatch[1],
      subpath: `scenarios/${fsMatch[1]}`,
    };
  }

  const compMatch = stripped.match(/^\/angular\/components\/([^/]+)$/);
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
