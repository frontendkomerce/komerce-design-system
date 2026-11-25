import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { readTemporaryD1bButtonContent } from './d1b-legacy-content-reader';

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
  const apiPath = path.join(distDir, 'api', 'react', `${componentName}.json`);
  if (!fs.existsSync(apiPath)) {
    throw new Error(
      `[docs-react] File API tidak ditemukan: packages/docs-content/dist/api/react/${componentName}.json`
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
      `[docs-react] File behavior tidak ditemukan: packages/docs-content/content/behaviors/${slug}.json`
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
  const statusPath = path.join(distDir, 'status', 'react.json');
  if (!fs.existsSync(statusPath)) return {};
  const raw = readJsonFile(statusPath);
  return raw && typeof raw === 'object' ? raw : {};
}

function enrichSpecBlocks(
  blocks: any[],
  pkgDir: string,
  distDir: string,
  statusMap: Record<string, Record<string, string>>
) {
  return blocks.map((block: any) => {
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
    name: 'docs-react-content',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const distDir = path.join(docsContentPkgDir, 'dist');
      const compDir = path.join(distDir, 'components');
      const indexFile = path.join(distDir, 'index.json');

      // Spec layout: dist/index.json + dist/components/<slug>.json
      if (fs.existsSync(compDir) && fs.existsSync(indexFile)) {
        const statusMap = loadStatusMap(distDir);
        const pages: Record<string, any> = {};
        const files = fs.readdirSync(compDir).filter((f) => f.endsWith('.json'));
        for (const file of files) {
          const page = readJsonFile(path.join(compDir, file));
          const slug = page.slug || path.basename(file, '.json');
          pages[slug] = {
            slug,
            title: page.title || slug,
            family: page.family || 'Tindakan',
            apg: page.apg || '',
            order: page.order ?? 99,
            blocks: enrichSpecBlocks(page.blocks || [], docsContentPkgDir, distDir, statusMap),
          };
        }
        const rawIdx = readJsonFile(indexFile);
        const indexList = Array.isArray(rawIdx) ? rawIdx : rawIdx.components || [];
        return `export const DOCS_INDEX = ${JSON.stringify(indexList)};\nexport const DOCS_PAGES = ${JSON.stringify(pages)};\n`;
      }

      // Temporary D1b layout fallback (isolated in ./d1b-legacy-content-reader.ts)
      const fallback = readTemporaryD1bButtonContent(distDir);
      return `export const DOCS_INDEX = ${JSON.stringify(fallback.indexList)};\nexport const DOCS_PAGES = ${JSON.stringify(fallback.pages)};\n`;
    },
  };
}
