const scenarioModules = import.meta.glob('./*/*.vue', { eager: true });
const scenarioRawModules = import.meta.glob('./*/*.vue', {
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

function countLibraryProps(source) {
  const importMatch = source.match(/import\s+\{([^}]+)\}\s+from\s+['"]@km-design-system\/vue3['"]/);
  if (!importMatch) return 0;
  const imported = importMatch[1]
    .split(',')
    .map((s) => s.trim())
    .filter((name) => /^[A-Z]/.test(name));
  const tplMatch = source.match(/<template>([\s\S]*?)<\/template>/);
  if (!tplMatch) return 0;
  const tpl = tplMatch[1];
  let totalProps = 0;
  for (const comp of imported) {
    const tagRegex = new RegExp(`<${comp}\\b([^>]*?)\\/?>`, 'g');
    let match;
    while ((match = tagRegex.exec(tpl)) !== null) {
      const attrsChunk = match[1].trim();
      if (!attrsChunk) continue;
      const attrMatches = attrsChunk.match(/(?:[:@]?[a-zA-Z0-9_-]+(?:="[^"]*"|='[^']*')?)/g);
      if (attrMatches) {
        totalProps += attrMatches.filter((a) => !a.startsWith('data-testid')).length;
      }
    }
  }
  return totalProps;
}

function createScenarioEntry(title, relPath, component, rawCode) {
  const code = rawCode.trim();
  const lineCount = code.split(/\r?\n/).length;
  const propCount = countLibraryProps(code);
  return { title, relPath, component, code, lineCount, propCount };
}

export const SCENARIO_MAP = {};

for (const [filePath, mod] of Object.entries(scenarioModules)) {
  const match = filePath.match(/^\.\/([^/]+)\/([^/]+)\.vue$/);
  if (!match) continue;
  const id = `${match[1]}/${match[2]}`;
  const raw = scenarioRawModules[filePath] || '';
  SCENARIO_MAP[id] = createScenarioEntry(
    id,
    `src/scenarios/${id}.vue`,
    mod.default,
    raw
  );
}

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
