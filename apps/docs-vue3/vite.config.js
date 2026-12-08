import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsContentRoot = path.resolve(__dirname, '../../packages/docs-content');
const docsContentDist = path.join(docsContentRoot, 'dist');
const docsContentBehaviorsDir = path.join(docsContentRoot, 'content', 'behaviors');
const VIRTUAL_ID = 'virtual:docs-content-vue3';
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_ID;

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function normalizeIndex(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.components)) return raw.components;
  if (raw && Array.isArray(raw.items)) return raw.items;
  return [];
}

function normalizeApiRows(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.props)) return raw.props;
  if (raw && Array.isArray(raw.rows)) return raw.rows;
  if (raw && Array.isArray(raw.entries)) return raw.entries;
  return [];
}

function normalizeKeyboardRows(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.rows)) return raw.rows;
  if (raw && Array.isArray(raw.behaviors)) return raw.behaviors;
  return [];
}

async function loadComponentDocs() {
  const componentsDir = path.join(docsContentDist, 'components');
  const indexFile = path.join(docsContentDist, 'index.json');
  const statusFile = path.join(docsContentDist, 'status', 'vue3.json');

  if (!fs.existsSync(componentsDir) || !fs.existsSync(indexFile)) {
    throw new Error(
      '[docs-vue3] Konten dokumentasi belum dibangun: packages/docs-content/dist/index.json atau dist/components/ tidak ditemukan.'
    );
  }

  const indexList = normalizeIndex(readJsonFile(indexFile));
  const statusMap = fs.existsSync(statusFile) ? readJsonFile(statusFile) : {};
  const highlightsFile = path.join(docsContentDist, 'highlights', 'vue3.json');
  const highlightsMap = fs.existsSync(highlightsFile) ? readJsonFile(highlightsFile) : {};
  const components = {};
  const apiTables = {};
  const keyboardTables = {};

  const files = fs.readdirSync(componentsDir).filter((f) => f.endsWith('.json'));
  for (const file of files) {
    const slug = path.basename(file, '.json');
    const raw = readJsonFile(path.join(componentsDir, file));
    const blocks = (Array.isArray(raw.blocks) ? raw.blocks : []).map((block) =>
      block.type === 'scenario' && block.id
        ? { ...block, codeHtml: highlightsMap[String(block.id)] || '' }
        : block
    );
    const doc = {
      slug: raw.slug || slug,
      title: raw.title || slug,
      family: raw.family || 'Komponen',
      apg: raw.apg || '',
      order: raw.order ?? 1,
      blocks,
    };
    components[doc.slug] = doc;

    for (const block of doc.blocks) {
      if (block.type === 'api') {
        const compName = block.component;
        if (!compName) {
          throw new Error(`[docs-vue3] Block type "api" in ${doc.slug}.json is missing "component" field.`);
        }
        const apiPath = path.join(docsContentDist, 'api', 'vue3', `${compName}.json`);
        if (!fs.existsSync(apiPath)) {
          throw new Error(
            `[docs-vue3] Missing required API JSON file for component "${compName}": ${apiPath}`
          );
        }
        apiTables[compName] = normalizeApiRows(readJsonFile(apiPath));
      } else if (block.type === 'keyboard') {
        const kbSlug = (block.component || doc.slug).toLowerCase();
        const behaviorPath = path.join(docsContentBehaviorsDir, `${kbSlug}.json`);
        if (!fs.existsSync(behaviorPath)) {
          throw new Error(
            `[docs-vue3] Missing required keyboard behaviors JSON file for "${kbSlug}": ${behaviorPath}`
          );
        }
        keyboardTables[kbSlug] = normalizeKeyboardRows(readJsonFile(behaviorPath));
      }
    }
  }

  return {
    indexList,
    components,
    apiTables,
    keyboardTables,
    statusMap,
  };
}

function docsContentVue3Plugin() {
  return {
    name: 'komerce-docs-content-vue3',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
      return null;
    },
    async load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return null;
      const payload = await loadComponentDocs();
      return `export default ${JSON.stringify(payload, null, 2)};`;
    },
  };
}

const docsBaseRaw = (process.env.DOCS_BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '');
const docsBasePrefix = docsBaseRaw ? `/${docsBaseRaw}` : '';

export default defineConfig({
  base: `${docsBasePrefix}/vue3/`,
  plugins: [docsContentVue3Plugin(), vue()],
});
