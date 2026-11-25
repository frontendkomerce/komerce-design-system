import type React from 'react';
import ButtonBasic from '../scenarios/button/basic';
import buttonBasicRaw from '../scenarios/button/basic.tsx?raw';
import ButtonVariants from '../scenarios/button/variants';
import buttonVariantsRaw from '../scenarios/button/variants.tsx?raw';
import ButtonDisabled from '../scenarios/button/disabled';
import buttonDisabledRaw from '../scenarios/button/disabled.tsx?raw';
import ToastBasic from '../scenarios/toast/basic';
import toastBasicRaw from '../scenarios/toast/basic.tsx?raw';
import AlertDialogBasic from '../scenarios/alert-dialog/basic';
import alertDialogBasicRaw from '../scenarios/alert-dialog/basic.tsx?raw';

export interface ScenarioEntry {
  id: string;
  title: string;
  relPath: string;
  component: React.ComponentType;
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
] as const;

function countComponentProps(rawCode: string): number {
  const importMatch = rawCode.match(/import\s+\{([^}]+)\}\s+from\s+['"]@komerce-design\/react['"]/);
  if (!importMatch) return 0;
  const imported = importMatch[1]
    .split(',')
    .map((s) => s.trim())
    .filter((name) => /^[A-Z]/.test(name));

  let totalProps = 0;
  for (const comp of imported) {
    const tagRegex = new RegExp(`<${comp}\\b([\\s\\S]*?)(?:\\/?>)`, 'g');
    let match: RegExpExecArray | null;
    while ((match = tagRegex.exec(rawCode)) !== null) {
      const attrs = match[1];
      const namedProps = attrs.match(/\b[a-zA-Z_][\w:-]*\s*=/g) || [];
      totalProps += namedProps.length;
    }
  }
  return totalProps;
}

function createScenario(
  id: string,
  title: string,
  relPath: string,
  component: React.ComponentType,
  rawSource: string
): ScenarioEntry {
  const code = rawSource.trim();
  const lineCount = code.split(/\r?\n/).length;
  const propCount = countComponentProps(code);
  return { id, title, relPath, component, code, lineCount, propCount };
}

export const SCENARIO_MAP: Record<string, ScenarioEntry> = {
  'button/basic': createScenario(
    'button/basic',
    'Pemakaian Dasar',
    'src/scenarios/button/basic.tsx',
    ButtonBasic,
    buttonBasicRaw
  ),
  'button/variants': createScenario(
    'button/variants',
    'Varian Visual',
    'src/scenarios/button/variants.tsx',
    ButtonVariants,
    buttonVariantsRaw
  ),
  'button/disabled': createScenario(
    'button/disabled',
    'Status Nonaktif (Disabled)',
    'src/scenarios/button/disabled.tsx',
    ButtonDisabled,
    buttonDisabledRaw
  ),
  'toast/basic': createScenario(
    'toast/basic',
    'Pemicu Notifikasi (Toast)',
    'src/scenarios/toast/basic.tsx',
    ToastBasic,
    toastBasicRaw
  ),
  'alert-dialog/basic': createScenario(
    'alert-dialog/basic',
    'Pemicu Konfirmasi (AlertDialog)',
    'src/scenarios/alert-dialog/basic.tsx',
    AlertDialogBasic,
    alertDialogBasicRaw
  ),
};

export function slugifyId(id: string): string {
  return id.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
}

export function parseRoute(pathname: string): ParsedRoute {
  const stripped = pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '');
  if (!stripped || stripped === '/react') {
    return { mode: 'home', slug: null, scenarioId: null, subpath: '' };
  }
  const fsMatch = stripped.match(/^\/react\/scenarios\/([^/]+\/[^/]+)$/);
  if (fsMatch) {
    return {
      mode: 'fullscreen',
      slug: null,
      scenarioId: fsMatch[1],
      subpath: `scenarios/${fsMatch[1]}`,
    };
  }
  const compMatch = stripped.match(/^\/react\/components\/([^/]+)$/);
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
