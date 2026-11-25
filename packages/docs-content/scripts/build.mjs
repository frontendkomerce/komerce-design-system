import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkDirective from 'remark-directive';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, '..');
const contentDir = path.join(pkgRoot, 'content', 'components');
const distDir = path.join(pkgRoot, 'dist');

const parser = unified().use(remarkParse).use(remarkDirective);
const htmlRenderer = unified().use(remarkRehype).use(rehypeStringify);

function renderProseNodes(nodes) {
  const hast = htmlRenderer.runSync({ type: 'root', children: nodes });
  return htmlRenderer.stringify(hast).trim();
}

function compileMarkdownToBlocks(markdownSource) {
  const tree = parser.parse(markdownSource);
  const blocks = [];
  let proseBuffer = [];

  const flushProse = () => {
    if (proseBuffer.length === 0) return;
    const html = renderProseNodes(proseBuffer);
    if (html) {
      blocks.push({ type: 'prose', html });
    }
    proseBuffer = [];
  };

  for (const node of tree.children) {
    if (
      (node.type === 'leafDirective' || node.type === 'containerDirective') &&
      node.name === 'scenario'
    ) {
      const id = node.attributes && node.attributes.id;
      if (!id) {
        throw new Error('::scenario directive is missing required id attribute');
      }
      flushProse();
      blocks.push({ type: 'scenario', id: String(id) });
    } else {
      proseBuffer.push(node);
    }
  }

  flushProse();
  return blocks;
}

fs.mkdirSync(distDir, { recursive: true });

const files = fs.readdirSync(contentDir).filter((f) => f.endsWith('.md'));
for (const file of files) {
  const slug = path.basename(file, '.md');
  const raw = fs.readFileSync(path.join(contentDir, file), 'utf-8');
  const blocks = compileMarkdownToBlocks(raw);
  const outPath = path.join(distDir, `${slug}.json`);
  fs.writeFileSync(outPath, JSON.stringify(blocks, null, 2) + '\n', 'utf-8');
  console.log(`[docs-content] Built ${slug}.json (${blocks.length} blocks)`);
}
