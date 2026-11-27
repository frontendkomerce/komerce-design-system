import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const shikiEntry = path.resolve(
  __dirname,
  '../../node_modules/.pnpm/shiki@2.5.0/node_modules/shiki/dist/index.mjs'
);

let highlighterPromise = null;
const SUPPORTED_LANGS = new Set([
  'ts',
  'tsx',
  'js',
  'jsx',
  'vue',
  'svelte',
  'html',
  'css',
  'bash',
  'sh',
  'json',
  'yaml',
  'md',
]);

async function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = import(pathToFileURL(shikiEntry).href).then((shiki) =>
      shiki.createHighlighter({
        themes: ['github-dark'],
        langs: ['typescript', 'tsx', 'javascript', 'jsx', 'vue', 'svelte', 'html', 'css', 'bash', 'json', 'markdown'],
      })
    );
  }
  return highlighterPromise;
}

function normalizeLang(raw) {
  const lower = String(raw || '').toLowerCase().trim();
  if (lower === 'sh' || lower === 'zsh' || lower === 'shell') return 'bash';
  if (lower === 'ts') return 'typescript';
  if (lower === 'js') return 'javascript';
  if (lower === 'md') return 'markdown';
  if (SUPPORTED_LANGS.has(lower)) return lower;
  return 'text';
}

function stripFrontmatter(markdown) {
  const text = String(markdown || '');
  if (!text.startsWith('---')) return text;
  const end = text.indexOf('\n---', 3);
  if (end === -1) return text;
  return text.slice(end + 4).replace(/^\s+/, '');
}

function normalizeInlineMath(line) {
  return line.replace(/\$([^$\n]+)\$/g, (_, expr) =>
    expr
      .replace(/\\le\b/g, '≤')
      .replace(/\\ge\b/g, '≥')
      .replace(/\\times\b/g, '×')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .trim()
  );
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function renderInlineCell(cell) {
  const escaped = escapeHtml(normalizeInlineMath(cell.trim()));
  return escaped
    .replace(/`([^`]+)`/g, '<code>$1</code>')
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

export async function highlightCode(code, rawLang) {
  const lang = normalizeLang(rawLang);
  if (lang === 'text') {
    return `<pre class="shiki github-dark"><code>${escapeHtml(code)}</code></pre>`;
  }
  try {
    const highlighter = await getHighlighter();
    return highlighter.codeToHtml(code, { lang, theme: 'github-dark' });
  } catch {
    return `<pre class="shiki github-dark"><code>${escapeHtml(code)}</code></pre>`;
  }
}

async function renderCodeCard(code, rawLang, label) {
  if (String(rawLang || '').toLowerCase().trim() === 'mermaid') {
    return [
      '<div class="docs-mermaid-card" data-mermaid-card>',
      '<div class="docs-mermaid-toolbar">',
      '<span class="docs-mermaid-title">Diagram Alur (Mermaid)</span>',
      '<div class="docs-mermaid-controls">',
      '<button type="button" class="docs-mermaid-btn" data-mermaid-zoom="out" aria-label="Perkecil diagram">−</button>',
      '<span class="docs-mermaid-zoom-label" data-mermaid-zoom-label>100%</span>',
      '<button type="button" class="docs-mermaid-btn" data-mermaid-zoom="in" aria-label="Perbesar diagram">+</button>',
      '<button type="button" class="docs-mermaid-btn" data-mermaid-zoom="reset">Reset</button>',
      '</div>',
      '</div>',
      '<div class="docs-mermaid-viewport">',
      `<div class="docs-mermaid-stage" data-mermaid-stage><pre class="mermaid">${escapeHtml(code)}</pre></div>`,
      '</div>',
      '</div>',
    ].join('');
  }
  const highlighted = await highlightCode(code, rawLang);
  const displayLabel = label || (rawLang ? rawLang.toUpperCase() : 'CODE');
  return `<div class="docs-code-card"><div class="docs-code-card-header"><span class="docs-code-card-lang">${escapeHtml(displayLabel)}</span><button type="button" class="docs-copy-btn" data-copy-code>Salin</button></div>${highlighted}</div>`;
}

async function renderCodeGroup(blocks) {
  if (blocks.length === 0) return '';
  const tabs = blocks
    .map((b, idx) => {
      const active = idx === 0 ? ' is-active' : '';
      const label = b.label || b.lang || `Tab ${idx + 1}`;
      return `<button type="button" class="docs-code-tab${active}" data-code-tab="${idx}">${escapeHtml(label)}</button>`;
    })
    .join('');
  const panels = await Promise.all(
    blocks.map(async (b, idx) => {
      const active = idx === 0 ? ' is-active' : '';
      const highlighted = await highlightCode(b.code, b.lang);
      return `<div class="docs-code-panel${active}" data-code-panel="${idx}"><button type="button" class="docs-copy-btn docs-copy-btn--floating" data-copy-code>Salin</button>${highlighted}</div>`;
    })
  );
  return `<div class="docs-code-group" data-code-group><div class="docs-code-tabs">${tabs}</div>${panels.join('')}</div>`;
}

function normalizeVitePressBadges(line) {
  return line.replace(/<Badge(?:\s+variant="([^"]*)")?\s*>([\s\S]*?)<\/Badge>/g, (_, _variant, text) => {
    return `<span class="docs-picker-badge">${text.trim()}</span>`;
  });
}

async function preprocessMarkdown(markdown) {
  const lines = stripFrontmatter(markdown).split('\n');
  const out = [];
  const headings = [];
  let inContainer = false;
  let codeGroupBlocks = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Fenced code blocks
    const fenceOpen = line.match(/^\s*(```+|~~~+)\s*([^\s\[]+)?(?:\s*\[([^\]]+)\])?/);
    if (fenceOpen) {
      const marker = fenceOpen[1][0];
      const lang = fenceOpen[2] || '';
      const label = fenceOpen[3] || '';
      const codeLines = [];
      let j = i + 1;
      while (j < lines.length && !new RegExp(`^\\s*${marker}{3,}\\s*$`).test(lines[j])) {
        codeLines.push(lines[j]);
        j++;
      }
      const code = codeLines.join('\n');
      if (inContainer === 'code-group') {
        codeGroupBlocks.push({ lang, label, code });
      } else {
        out.push('');
        out.push(await renderCodeCard(code, lang, label));
        out.push('');
      }
      i = j;
      continue;
    }

    // VitePress containers: ::: info / tip / warning / danger / code-group
    const containerOpen = line.match(/^\s*:::\s*([a-zA-Z0-9_-]+)(?:\s+(.*))?$/);
    if (containerOpen) {
      const kind = containerOpen[1].toLowerCase();
      const title = (containerOpen[2] || '').trim();
      if (kind === 'code-group') {
        inContainer = 'code-group';
        codeGroupBlocks = [];
        continue;
      }
      inContainer = kind;
      out.push(`<div class="docs-callout docs-callout--${escapeHtml(kind)}">`);
      if (title) {
        out.push(`<div class="docs-callout-title">${escapeHtml(title)}</div>`);
      }
      out.push('');
      continue;
    }

    if (inContainer && /^\s*:::\s*$/.test(line)) {
      if (inContainer === 'code-group') {
        out.push('');
        out.push(await renderCodeGroup(codeGroupBlocks));
        out.push('');
        codeGroupBlocks = [];
      } else {
        out.push('');
        out.push('</div>');
      }
      inContainer = false;
      continue;
    }

    // GFM pipe tables
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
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

    out.push(normalizeVitePressBadges(normalizeInlineMath(line)));
  }

  return { prepared: out.join('\n') };
}

function addHeadingIdsAndExtractToc(html) {
  const headings = [];
  const usedIds = new Map();
  const updatedHtml = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner) => {
    const plain = inner
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
    const baseId = slugifyHeading(plain) || 'section';
    const count = (usedIds.get(baseId) || 0) + 1;
    usedIds.set(baseId, count);
    const id = count === 1 ? baseId : `${baseId}-${count}`;
    headings.push({ id, text: plain });
    return `<h2 id="${escapeHtml(id)}">${inner}</h2>`;
  });
  return { html: updatedHtml, headings };
}

export async function renderGuideDocument(markdown) {
  const { prepared } = await preprocessMarkdown(markdown);
  const file = await unified()
    .use(remarkParse)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(prepared);
  return addHeadingIdsAndExtractToc(String(file));
}

export async function renderMarkdownToHtml(markdown) {
  const doc = await renderGuideDocument(markdown);
  return doc.html;
}
