import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue2 from '@vitejs/plugin-vue2';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsContentPkgDir = path.resolve(__dirname, '../../packages/docs-content');

const VIRTUAL_ID = 'virtual:docs-content';
const RESOLVED_ID = '\0' + VIRTUAL_ID;

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function loadApiRows(distDir, componentName) {
  const apiPath = path.join(distDir, 'api', 'vue2', `${componentName}.json`);
  if (!fs.existsSync(apiPath)) {
    throw new Error(
      `[docs-vue2] File API wajib tidak ditemukan: packages/docs-content/dist/api/vue2/${componentName}.json`
    );
  }
  return readJsonFile(apiPath);
}

function loadKeyboardRows(pkgDir, slug) {
  const behaviorPath = path.join(pkgDir, 'content', 'behaviors', `${slug}.json`);
  if (!fs.existsSync(behaviorPath)) {
    throw new Error(
      `[docs-vue2] File behavior wajib tidak ditemukan: packages/docs-content/content/behaviors/${slug}.json`
    );
  }
  return readJsonFile(behaviorPath);
}

function loadStatusMap(distDir) {
  const statusPath = path.join(distDir, 'status', 'vue2.json');
  if (!fs.existsSync(statusPath)) return {};
  return readJsonFile(statusPath);
}

function loadHighlightsMap(distDir) {
  const highlightsPath = path.join(distDir, 'highlights', 'vue2.json');
  if (!fs.existsSync(highlightsPath)) return {};
  return readJsonFile(highlightsPath);
}

function enrichBlocks(blocks, pkgDir, distDir, statusMap, highlightsMap) {
  return blocks.map((block) => {
    if (block.type === 'scenario' && block.id) {
      return { ...block, codeHtml: highlightsMap[String(block.id)] || '' };
    }
    if (block.type === 'api') {
      return { ...block, rows: loadApiRows(distDir, block.component) };
    }
    if (block.type === 'keyboard') {
      return { ...block, rows: loadKeyboardRows(pkgDir, block.component) };
    }
    if (block.type === 'status') {
      return { ...block, status: statusMap[block.component] || null };
    }
    return block;
  });
}

function loadSpecDocsContent(pkgDir) {
  const distDir = path.join(pkgDir, 'dist');
  const compDir = path.join(distDir, 'components');
  const indexFile = path.join(distDir, 'index.json');

  if (!fs.existsSync(compDir) || !fs.existsSync(indexFile)) {
    throw new Error(
      '[docs-vue2] Konten dokumentasi belum dibangun: packages/docs-content/dist/index.json atau dist/components/ tidak ditemukan.'
    );
  }

  const indexList = readJsonFile(indexFile);
  const statusMap = loadStatusMap(distDir);
  const highlightsMap = loadHighlightsMap(distDir);
  const pages = {};
  for (const entry of indexList) {
    const pagePath = path.join(compDir, `${entry.slug}.json`);
    const page = readJsonFile(pagePath);
    pages[entry.slug] = {
      ...page,
      blocks: enrichBlocks(page.blocks || [], pkgDir, distDir, statusMap, highlightsMap),
    };
  }
  return { indexList, pages };
}

function docsVue2ContentPlugin(pkgDir) {
  return {
    name: 'docs-vue2-content',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const { indexList, pages } = loadSpecDocsContent(pkgDir);
      return `export const DOCS_INDEX = ${JSON.stringify(indexList)};\nexport const DOCS_PAGES = ${JSON.stringify(pages)};\n`;
    },
  };
}

const docsBaseRaw = (process.env.DOCS_BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '');
const docsBasePrefix = docsBaseRaw ? `/${docsBaseRaw}` : '';

export default defineConfig({
  base: `${docsBasePrefix}/vue2/`,
  plugins: [vue2(), docsVue2ContentPlugin(docsContentPkgDir)],
});
