const scenarioModules = import.meta.glob('./scenarios/*/*.vue', { eager: true });
const scenarioRawModules = import.meta.glob('./scenarios/*/*.vue', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const FRAMEWORKS = [
  { id: 'react', label: 'React 19' },
  { id: 'vue3', label: 'Vue 3' },
  { id: 'vue2', label: 'Vue 2.7' },
  { id: 'svelte', label: 'Svelte 5' },
  { id: 'angular', label: 'Angular 14' },
];

function countComponentProps(rawCode) {
  const importMatch = rawCode.match(/import\s+\{([^}]+)\}\s+from\s+['"]@km-design-system\/vue2['"]/);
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

export const SCENARIO_MAP = {};

for (const [filePath, mod] of Object.entries(scenarioModules)) {
  const match = filePath.match(/^\.\/scenarios\/([^/]+)\/([^/]+)\.vue$/);
  if (!match) continue;
  const id = `${match[1]}/${match[2]}`;
  const raw = scenarioRawModules[filePath] || '';
  SCENARIO_MAP[id] = createScenario(
    id,
    id,
    `src/scenarios/${id}.vue`,
    mod.default,
    raw
  );
}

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
