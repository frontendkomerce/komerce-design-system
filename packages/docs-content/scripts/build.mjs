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
const htmlRenderer = unified()
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeStringify, { allowDangerousHtml: true });

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInlineCell(cell) {
  const escaped = escapeHtml(cell.trim());
  return escaped
    .replace(/`([^`]+)`/g, '<code class="docs-inline-code">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function splitPipeRow(line) {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '`') {
      inCode = !inCode;
      cur += ch;
    } else if (ch === '\\' && trimmed[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (ch === '|' && !inCode) {
      cells.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur);
  return cells;
}

function isTableSeparator(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cells = splitPipeRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^\s*:?-{2,}:?\s*$/.test(c));
}

function buildHtmlTable(headerLine, bodyLines) {
  const headers = splitPipeRow(headerLine);
  const thead = `<thead><tr>${headers.map((h) => `<th>${renderInlineCell(h)}</th>`).join('')}</tr></thead>`;
  const rows = bodyLines
    .map((line) => {
      const cells = splitPipeRow(line);
      return `<tr>${headers.map((_, idx) => `<td>${renderInlineCell(cells[idx] || '')}</td>`).join('')}</tr>`;
    })
    .join('');
  return `<div class="docs-table-wrap"><div class="docs-table-scroll"><table class="docs-table">${thead}<tbody>${rows}</tbody></table></div></div>`;
}

function preprocessComponentMarkdown(markdownSource) {
  const lines = String(markdownSource || '').split(/\r?\n/);
  const out = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```+|~~~+)/.test(line)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (!inFence && line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const bodyLines = [];
      let j = i + 2;
      while (j < lines.length && lines[j].trim().includes('|') && !/^\s*$/.test(lines[j])) {
        bodyLines.push(lines[j]);
        j++;
      }
      out.push('');
      out.push(buildHtmlTable(line, bodyLines));
      out.push('');
      i = j - 1;
      continue;
    }
    out.push(line);
  }
  return out.join('\n');
}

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

function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function postprocessProseHtml(rawHtml, usedIds = new Map()) {
  let html = String(rawHtml || '').replace(/<(h2|h3)>([\s\S]*?)<\/\1>/g, (_, tag, inner) => {
    const plain = inner
      .replace(/<[^>]+>/g, '')
      .replace(/&#x([0-9a-f]+);/gi, (__, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/&#([0-9]+);/g, (__, dec) => String.fromCharCode(parseInt(dec, 10)))
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
    const baseId = slugifyHeading(plain) || 'section';
    const count = (usedIds.get(baseId) || 0) + 1;
    usedIds.set(baseId, count);
    const id = count === 1 ? baseId : `${baseId}-${count}`;
    return `<${tag} id="${escapeHtml(id)}">${inner}</${tag}>`;
  });

  html = html.replace(
    /<pre><code(?:\s+class="language-([^"]+)")?>([\s\S]*?)<\/code><\/pre>/g,
    (_, lang, codeHtml) => {
      const label = (lang || 'code').toUpperCase();
      return `<div class="docs-code-card"><div class="docs-code-card-header"><span class="docs-code-card-lang">${escapeHtml(label)}</span></div><pre class="shiki github-dark"><code>${codeHtml}</code></pre></div>`;
    }
  );
  return html;
}

function renderProseNodes(nodes, usedIds) {
  const hast = htmlRenderer.runSync({ type: 'root', children: nodes });
  return postprocessProseHtml(htmlRenderer.stringify(hast).trim(), usedIds);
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

function resolveDirectiveBlock(node, { pkgRoot, distDir, usedIds }) {
  if (!KNOWN_DIRECTIVES.has(node.name)) {
    throw new Error(`[docs-content] Unknown directive "::${node.name}"`);
  }
  const attrs = node.attributes || {};
  if (node.name === 'scenario') {
    const id = attrs.id ? String(attrs.id).trim() : '';
    if (!id) throw new Error('[docs-content] ::scenario directive is missing required id attribute');
    const title = (attrs.title ? String(attrs.title) : extractDirectiveText(node)).trim() || id;
    let descriptionHtml = '';
    if (node.type === 'containerDirective' && Array.isArray(node.children) && node.children.length > 0) {
      descriptionHtml = renderProseNodes(node.children, usedIds);
    } else if (attrs.description) {
      descriptionHtml = `<p>${renderInlineCell(String(attrs.description))}</p>`;
    }
    return descriptionHtml ? { type: 'scenario', id, title, descriptionHtml } : { type: 'scenario', id, title };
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
  const tree = parser.parse(preprocessComponentMarkdown(markdownSource));
  const blocks = [];
  let proseBuffer = [];
  const usedIds = new Map();

  const flushProse = () => {
    if (proseBuffer.length === 0) return;
    const html = renderProseNodes(proseBuffer, usedIds);
    if (html) blocks.push({ type: 'prose', html });
    proseBuffer = [];
  };

  for (const node of tree.children) {
    if (node.type === 'leafDirective' || node.type === 'containerDirective' || node.type === 'textDirective') {
      flushProse();
      blocks.push(resolveDirectiveBlock(node, { pkgRoot, distDir, usedIds }));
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
