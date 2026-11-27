import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

export interface ApiPropRow {
  name: string;
  type: string;
  default: string;
  description: string;
}

export interface KeyboardRow {
  keys: string;
  description: string;
  test: string;
}

const VIRTUAL_ID = 'virtual:docs-content';
const RESOLVED_ID = '\0' + VIRTUAL_ID;

function readJsonFile(filePath: string): any {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function loadApiRows(distDir: string, componentName: string): ApiPropRow[] {
  const apiPath = path.join(distDir, 'api', 'svelte', `${componentName}.json`);
  if (!fs.existsSync(apiPath)) {
    throw new Error(
      `[docs-svelte] File API tidak ditemukan: packages/docs-content/dist/api/svelte/${componentName}.json`
    );
  }
  const raw = readJsonFile(apiPath);
  const list = Array.isArray(raw) ? raw : raw.props || raw.rows || [];
  return list.map((item: any) => ({
    name: String(item.name || ''),
    type: String(item.type || ''),
    default: String(item.default ?? item.defaultValue ?? '-'),
    description: String(item.description || ''),
  }));
}

function loadKeyboardRows(pkgDir: string, slug: string): KeyboardRow[] {
  const behaviorPath = path.join(pkgDir, 'content', 'behaviors', `${slug}.json`);
  if (!fs.existsSync(behaviorPath)) {
    throw new Error(
      `[docs-svelte] File behavior tidak ditemukan: packages/docs-content/content/behaviors/${slug}.json`
    );
  }
  const raw = readJsonFile(behaviorPath);
  const list = Array.isArray(raw) ? raw : raw.rows || raw.behaviors || [];
  return list.map((row: any) => ({
    keys: Array.isArray(row.keys) ? row.keys.join(' / ') : String(row.keys || row.key || ''),
    description: String(row.description || ''),
    test: String(row.test || ''),
  }));
}

function loadStatusMap(distDir: string): Record<string, Record<string, string>> {
  const statusPath = path.join(distDir, 'status', 'svelte.json');
  if (!fs.existsSync(statusPath)) return {};
  const raw = readJsonFile(statusPath);
  return raw && typeof raw === 'object' ? raw : {};
}

function loadHighlightsMap(distDir: string): Record<string, string> {
  const highlightsPath = path.join(distDir, 'highlights', 'svelte.json');
  if (!fs.existsSync(highlightsPath)) return {};
  const raw = readJsonFile(highlightsPath);
  return raw && typeof raw === 'object' ? raw : {};
}

function enrichBlocks(
  blocks: any[],
  pkgDir: string,
  distDir: string,
  statusMap: Record<string, Record<string, string>>,
  highlightsMap: Record<string, string>
) {
  return blocks.map((block: any) => {
    if (block.type === 'scenario' && block.id) {
      return { ...block, codeHtml: highlightsMap[String(block.id)] || '' };
    }
    if (block.type === 'api') {
      const comp = String(block.component || 'Button');
      return { ...block, rows: loadApiRows(distDir, comp) };
    }
    if (block.type === 'keyboard') {
      const comp = String(block.component || 'button');
      return { ...block, rows: loadKeyboardRows(pkgDir, comp) };
    }
    if (block.type === 'status') {
      const comp = String(block.component || 'button').toLowerCase();
      return { ...block, status: statusMap[comp] || null };
    }
    return block;
  });
}

export function docsContentPlugin(docsContentPkgDir: string): Plugin {
  return {
    name: 'docs-svelte-content',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const distDir = path.join(docsContentPkgDir, 'dist');
      const compDir = path.join(distDir, 'components');
      const indexFile = path.join(distDir, 'index.json');

      if (!fs.existsSync(compDir) || !fs.existsSync(indexFile)) {
        throw new Error(
          '[docs-svelte] Konten dokumentasi belum dibangun: packages/docs-content/dist/index.json atau dist/components/ tidak ditemukan.'
        );
      }

      const statusMap = loadStatusMap(distDir);
      const highlightsMap = loadHighlightsMap(distDir);
      const pages: Record<string, any> = {};
      const files = fs.readdirSync(compDir).filter((f) => f.endsWith('.json'));
      for (const file of files) {
        const page = readJsonFile(path.join(compDir, file));
        const slug = page.slug || path.basename(file, '.md').replace(/\.json$/, '');
        pages[slug] = {
          slug,
          title: page.title || slug,
          family: page.family || 'Komponen',
          apg: page.apg || '',
          order: page.order ?? 99,
          blocks: enrichBlocks(page.blocks || [], docsContentPkgDir, distDir, statusMap, highlightsMap),
        };
      }

      const rawIdx = readJsonFile(indexFile);
      const indexList = Array.isArray(rawIdx) ? rawIdx : rawIdx.components || [];

      return `export const DOCS_INDEX = ${JSON.stringify(indexList)};\nexport const DOCS_PAGES = ${JSON.stringify(pages)};\n`;
    },
  };
}
