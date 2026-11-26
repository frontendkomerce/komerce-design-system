import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkDirective from 'remark-directive';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { FRAMEWORKS, generateAllApis } from './generate-api.mjs';
import { highlightCode } from '../markdown.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultPkgRoot = path.resolve(__dirname, '..');

const KNOWN_DIRECTIVES = new Set(['scenario', 'api', 'keyboard', 'status']);
const parser = unified().use(remarkParse).use(remarkDirective);
const htmlRenderer = unified().use(remarkRehype).use(rehypeStringify);

export function parseFrontMatter(rawSource) {
  const match = rawSource.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { meta: { title: '', family: '', apg: '', order: 999 }, body: rawSource };
  }
  const meta = { title: '', family: '', apg: '', order: 999 };
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1].trim();
    const val = kv[2].trim().replace(/^['"]|['"]$/g, '');
    if (key === 'order') meta.order = val ? Number(val) : 999;
    else if (key in meta) meta[key] = val;
  }
  return { meta, body: match[2] };
}

function renderProseNodes(nodes) {
  const hast = htmlRenderer.runSync({ type: 'root', children: nodes });
  return htmlRenderer.stringify(hast).trim();
}

function extractDirectiveText(node) {
  if (!Array.isArray(node.children)) return '';
  return node.children
    .map((c) => (typeof c.value === 'string' ? c.value : ''))
    .join('')
    .trim();
}

function assertNoNestedDirectives(node) {
  if (node.type === 'textDirective' || node.type === 'leafDirective' || node.type === 'containerDirective') {
    throw new Error(`[docs-content] Unknown or unsupported directive "::${node.name}"`);
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) assertNoNestedDirectives(child);
  }
}

function resolveDirectiveBlock(node, { pkgRoot, distDir }) {
  if (!KNOWN_DIRECTIVES.has(node.name)) {
    throw new Error(`[docs-content] Unknown directive "::${node.name}"`);
  }
  const attrs = node.attributes || {};
  if (node.name === 'scenario') {
    const id = attrs.id ? String(attrs.id).trim() : '';
    if (!id) throw new Error('[docs-content] ::scenario directive is missing required id attribute');
    const title = (attrs.title ? String(attrs.title) : extractDirectiveText(node)).trim() || id;
    return { type: 'scenario', id, title };
  }
  const component = attrs.component ? String(attrs.component).trim() : '';
  if (!component) {
    throw new Error(`[docs-content] ::${node.name} directive is missing required component attribute`);
  }
  if (node.name === 'api') {
    for (const fw of FRAMEWORKS) {
      const apiFile = path.join(distDir, 'api', fw, `${component}.json`);
      if (!fs.existsSync(apiFile)) {
        throw new Error(`[docs-content] Missing API JSON file for ::api{component="${component}"}: ${apiFile}`);
      }
    }
    return { type: 'api', component };
  }
  if (node.name === 'keyboard') {
    const behaviorFile = path.join(pkgRoot, 'content', 'behaviors', `${component}.json`);
    if (!fs.existsSync(behaviorFile)) {
      throw new Error(`[docs-content] Missing behavior file for ::keyboard{component="${component}"}: ${behaviorFile}`);
    }
    return { type: 'keyboard', component };
  }
  return { type: 'status', component };
}

export function compileMarkdownToBlocks(markdownSource, options = {}) {
  const pkgRoot = options.pkgRoot || defaultPkgRoot;
  const distDir = options.distDir || path.join(pkgRoot, 'dist');
  const tree = parser.parse(markdownSource);
  const blocks = [];
  let proseBuffer = [];

  const flushProse = () => {
    if (proseBuffer.length === 0) return;
    const html = renderProseNodes(proseBuffer);
    if (html) blocks.push({ type: 'prose', html });
    proseBuffer = [];
  };

  for (const node of tree.children) {
    if (node.type === 'leafDirective' || node.type === 'containerDirective' || node.type === 'textDirective') {
      flushProse();
      blocks.push(resolveDirectiveBlock(node, { pkgRoot, distDir }));
    } else {
      assertNoNestedDirectives(node);
      proseBuffer.push(node);
    }
  }

  flushProse();
  return blocks;
}

export function buildDocsContent(options = {}) {
  const pkgRoot = options.pkgRoot || defaultPkgRoot;
  const contentDir = path.join(pkgRoot, 'content', 'components');
  const distDir = options.distDir || path.join(pkgRoot, 'dist');
  const distComponentsDir = path.join(distDir, 'components');
  const distStatusDir = path.join(distDir, 'status');

  fs.mkdirSync(distComponentsDir, { recursive: true });
  fs.mkdirSync(distStatusDir, { recursive: true });

  if (!options.skipApiGen) {
    generateAllApis({ pkgRoot, outDir: path.join(distDir, 'api') });
  }

  for (const fw of FRAMEWORKS) {
    const statusFile = path.join(distStatusDir, `${fw}.json`);
    if (!fs.existsSync(statusFile)) {
      fs.writeFileSync(statusFile, '{}\n', 'utf-8');
    }
  }

  const indexEntries = [];
  const files = fs.readdirSync(contentDir).filter((f) => f.endsWith('.md'));

  for (const file of files) {
    const slug = path.basename(file, '.md');
    const raw = fs.readFileSync(path.join(contentDir, file), 'utf-8');
    const { meta, body } = parseFrontMatter(raw);
    const title = meta.title || slug.charAt(0).toUpperCase() + slug.slice(1);
    const family = meta.family || 'Umum';
    const apg = meta.apg || '';
    const order = Number.isFinite(meta.order) ? meta.order : 999;
    const blocks = compileMarkdownToBlocks(body, { pkgRoot, distDir });

    const pageDoc = { slug, title, family, apg, order, blocks };
    fs.writeFileSync(path.join(distComponentsDir, `${slug}.json`), JSON.stringify(pageDoc, null, 2) + '\n', 'utf-8');
    const legacyFlatFile = path.join(distDir, `${slug}.json`);
    if (fs.existsSync(legacyFlatFile)) {
      fs.unlinkSync(legacyFlatFile);
    }
    indexEntries.push({ slug, title, family, apg, order });
    if (!options.quiet) {
      console.log(`[docs-content] Built components/${slug}.json (${blocks.length} blocks)`);
    }
  }

  indexEntries.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  fs.writeFileSync(path.join(distDir, 'index.json'), JSON.stringify(indexEntries, null, 2) + '\n', 'utf-8');
  return { indexEntries };
}

function collectFilesRecursive(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

export async function buildScenarioHighlights(options = {}) {
  const pkgRoot = options.pkgRoot || defaultPkgRoot;
  const distDir = options.distDir || path.join(pkgRoot, 'dist');
  const appsDir = path.resolve(pkgRoot, '../../apps');
  const highlightsDir = path.join(distDir, 'highlights');
  fs.mkdirSync(highlightsDir, { recursive: true });

  const fwConfigs = [
    { fw: 'react', ext: '.tsx', lang: 'tsx' },
    { fw: 'vue3', ext: '.vue', lang: 'vue' },
    { fw: 'vue2', ext: '.vue', lang: 'vue' },
    { fw: 'svelte', ext: '.svelte', lang: 'svelte' },
    { fw: 'angular', ext: '.component.ts', lang: 'ts' },
  ];

  for (const cfg of fwConfigs) {
    const scenariosDir = path.join(appsDir, `docs-${cfg.fw}`, 'src', 'scenarios');
    const files = collectFilesRecursive(scenariosDir).filter((f) => f.endsWith(cfg.ext));
    const map = {};
    for (const filePath of files) {
      const rel = path.relative(scenariosDir, filePath).replace(/\\/g, '/');
      const id = rel.slice(0, -cfg.ext.length);
      const raw = fs.readFileSync(filePath, 'utf-8').trim();
      map[id] = await highlightCode(raw, cfg.lang);
    }
    fs.writeFileSync(path.join(highlightsDir, `${cfg.fw}.json`), JSON.stringify(map, null, 2) + '\n', 'utf-8');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildDocsContent();
  await buildScenarioHighlights();
}
