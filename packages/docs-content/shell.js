export const FRAMEWORKS = [
  { id: 'react', label: 'React 19' },
  { id: 'vue3', label: 'Vue 3' },
  { id: 'vue2', label: 'Vue 2.7' },
  { id: 'svelte', label: 'Svelte 5' },
  { id: 'angular', label: 'Angular 14' },
];

export const TOP_NAV_LINKS = [
  { href: '/guides/tokens', slug: 'tokens', label: 'Design Tokens' },
  { href: '/guides/getting-started', slug: 'getting-started', label: 'Panduan Mulai' },
  { href: '/guides/headless-primitives', slug: 'headless-primitives', label: 'Headless Core' },
  { href: '/guides/architecture', slug: 'architecture', label: 'Arsitektur' },
];

export function getFrameworkLabel(fw) {
  return FRAMEWORKS.find((item) => item.id === fw)?.label || fw;
}

export function getFrameworkHref(targetFw, subpath) {
  return subpath ? `/${targetFw}/${subpath}` : `/${targetFw}/`;
}

export function slugifyId(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function groupSidebarItems(items) {
  const sorted = [...(items || [])].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  const groups = [];
  const byFamily = new Map();
  for (const entry of sorted) {
    const family = entry.family || 'Komponen';
    if (!byFamily.has(family)) {
      const entries = [];
      byFamily.set(family, entries);
      groups.push({ family, familySlug: slugifyId(family), entries });
    }
    byFamily.get(family).push(entry);
  }
  return groups;
}

export function parseDocsRoute(fw, pathname) {
  const prefix = `/${fw}`;
  const raw = String(pathname || '/');
  const stripped = raw.startsWith(prefix) ? raw.slice(prefix.length) : raw;
  const clean = stripped.replace(/^\/+|\/+$/g, '');

  if (!clean) {
    return { mode: 'home', slug: null, scenarioId: null, probeMode: null, subpath: '' };
  }
  if (clean.startsWith('components/')) {
    const slug = clean.slice('components/'.length);
    return { mode: 'component', slug, scenarioId: null, probeMode: null, subpath: `components/${slug}` };
  }
  if (clean.startsWith('scenarios/')) {
    const scenarioId = clean.slice('scenarios/'.length);
    return { mode: 'fullscreen', slug: null, scenarioId, probeMode: null, subpath: `scenarios/${scenarioId}` };
  }
  if (clean.startsWith('probe/')) {
    const probeMode = clean.slice('probe/'.length) || 'clean';
    return { mode: 'probe', slug: null, scenarioId: null, probeMode, subpath: `probe/${probeMode}` };
  }
  return { mode: 'not-found', slug: clean, scenarioId: null, probeMode: null, subpath: clean };
}

export function isSpaNavigationEvent(event) {
  return Boolean(
    event &&
      !event.defaultPrevented &&
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
  );
}

export function formatKeyboardKeys(keys) {
  return Array.isArray(keys) ? keys.join(' / ') : String(keys || '');
}

export function getStatusEntries(statusObj) {
  if (!statusObj) return [];
  if (Array.isArray(statusObj)) return statusObj;
  if (typeof statusObj !== 'object') return [];
  return Object.entries(statusObj).map(([title, status]) => ({ title, status }));
}

export function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem('kd-docs-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function applyDocsTheme(theme) {
  const isDark = theme === 'dark';
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark);
  }
  try {
    window.localStorage.setItem('kd-docs-theme', isDark ? 'dark' : 'light');
  } catch {
    // ignore storage errors
  }
  return isDark ? 'dark' : 'light';
}

export function toAnchorId(prefix, value) {
  return `${prefix}-${slugifyId(value)}`;
}

export function buildComponentToc(page, scenarioMap) {
  if (typeof document !== 'undefined' && page?.title) {
    document.title = `${page.title} — Komerce Design System`;
  }
  if (!page || !Array.isArray(page.blocks)) return [];
  const items = [];
  for (const block of page.blocks) {
    if (block.type === 'scenario' && block.id && scenarioMap?.[block.id]) {
      items.push({
        id: toAnchorId('scenario', block.id),
        text: block.title || scenarioMap[block.id].title,
      });
    } else if (block.type === 'api') {
      items.push({
        id: toAnchorId('api', block.component || page.slug),
        text: block.component ? `Referensi API (${block.component})` : 'Referensi API',
      });
    } else if (block.type === 'keyboard') {
      items.push({
        id: toAnchorId('keyboard', block.component || page.slug),
        text: 'Interaksi Keyboard',
      });
    } else if (block.type === 'status') {
      items.push({
        id: toAnchorId('status', block.component || page.slug),
        text: 'Status Verifikasi E2E',
      });
    }
  }
  return items;
}

export function bindTocScrollSpy(tocItems, onActive) {
  if (typeof window === 'undefined' || !Array.isArray(tocItems) || tocItems.length === 0) {
    return () => {};
  }
  const update = () => {
    let activeId = tocItems[0].id;
    for (const item of tocItems) {
      const el = document.getElementById(item.id);
      if (el && el.getBoundingClientRect().top <= 110) {
        activeId = item.id;
      }
    }
    onActive(activeId);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  return () => window.removeEventListener('scroll', update);
}
