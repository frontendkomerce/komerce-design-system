import type { Component } from 'svelte';

const scenarioModules = import.meta.glob<{ default: Component }>('../scenarios/*/*.svelte', {
  eager: true,
});
const scenarioRawModules = import.meta.glob<string>('../scenarios/*/*.svelte', {
  query: '?raw',
  import: 'default',
  eager: true,
});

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
  const importMatch = rawCode.match(/import\s+\{([^}]+)\}\s+from\s+['"]@km-design-system\/svelte['"]/);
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

export const SCENARIO_MAP: Record<string, ScenarioEntry> = {};

for (const [filePath, mod] of Object.entries(scenarioModules)) {
  const match = filePath.match(/^\.\.\/scenarios\/([^/]+)\/([^/]+)\.svelte$/);
  if (!match) continue;
  const id = `${match[1]}/${match[2]}`;
  const raw = scenarioRawModules[filePath] || '';
  SCENARIO_MAP[id] = createScenario(
    id,
    id,
    `src/scenarios/${id}.svelte`,
    mod.default,
    raw
  );
}

export function slugifyId(id: string): string {
  return id.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
}

export function parseRoute(pathname: string): ParsedRoute {
  const idx = pathname.indexOf('/svelte');
  const rel = idx > 0 ? pathname.slice(idx) : pathname;
  const stripped = rel.replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '');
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
