import type { Component } from 'svelte';
import ButtonBasic from '../scenarios/button/basic.svelte';
import buttonBasicRaw from '../scenarios/button/basic.svelte?raw';
import ButtonVariants from '../scenarios/button/variants.svelte';
import buttonVariantsRaw from '../scenarios/button/variants.svelte?raw';
import ButtonDisabled from '../scenarios/button/disabled.svelte';
import buttonDisabledRaw from '../scenarios/button/disabled.svelte?raw';
import ToastBasic from '../scenarios/toast/basic.svelte';
import toastBasicRaw from '../scenarios/toast/basic.svelte?raw';
import AlertDialogBasic from '../scenarios/alert-dialog/basic.svelte';
import alertDialogBasicRaw from '../scenarios/alert-dialog/basic.svelte?raw';

export interface ScenarioEntry {
  id: string;
  title: string;
  relPath: string;
  component: Component;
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
  const importMatch = rawCode.match(/import\s+\{([^}]+)\}\s+from\s+['"]@komerce-design\/svelte['"]/);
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
      const shorthandProps = attrs.match(/\{\s*[a-zA-Z_]\w*\s*\}/g) || [];
      totalProps += namedProps.length + shorthandProps.length;
    }
  }
  return totalProps;
}

function createScenario(
  id: string,
  title: string,
  relPath: string,
  component: Component,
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
    'Tombol Dasar & Event Handler',
    'src/scenarios/button/basic.svelte',
    ButtonBasic,
    buttonBasicRaw
  ),
  'button/variants': createScenario(
    'button/variants',
    'Variasi Visual Button',
    'src/scenarios/button/variants.svelte',
    ButtonVariants,
    buttonVariantsRaw
  ),
  'button/disabled': createScenario(
    'button/disabled',
    'Tombol Nonaktif (Disabled)',
    'src/scenarios/button/disabled.svelte',
    ButtonDisabled,
    buttonDisabledRaw
  ),
  'toast/basic': createScenario(
    'toast/basic',
    'Pemicu Toast (Top-Right Viewport)',
    'src/scenarios/toast/basic.svelte',
    ToastBasic,
    toastBasicRaw
  ),
  'alert-dialog/basic': createScenario(
    'alert-dialog/basic',
    'Pemicu AlertDialog (Focus Trap & Escape)',
    'src/scenarios/alert-dialog/basic.svelte',
    AlertDialogBasic,
    alertDialogBasicRaw
  ),
};

export function slugifyId(id: string): string {
  return id.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
}

export function parseRoute(pathname: string): ParsedRoute {
  const stripped = pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '');
  if (!stripped || stripped === '/svelte') {
    return { mode: 'home', slug: null, scenarioId: null, subpath: '' };
  }
  const fsMatch = stripped.match(/^\/svelte\/scenarios\/([^/]+\/[^/]+)$/);
  if (fsMatch) {
    return {
      mode: 'fullscreen',
      slug: null,
      scenarioId: fsMatch[1],
      subpath: `scenarios/${fsMatch[1]}`,
    };
  }
  const compMatch = stripped.match(/^\/svelte\/components\/([^/]+)$/);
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
