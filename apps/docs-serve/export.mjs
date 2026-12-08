import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_DISTS,
  FRAMEWORKS,
  GUIDE_ITEMS,
  docsContentDistPath,
  docsCssPath,
  docsMarkdownRoot,
  normalizeBasePath,
  renderGuidePageHtml,
  renderGuidesRedirectHtml,
  renderNotFoundHtml,
  renderPickerHtml,
  resolveDistRoot,
  tokensCssPath,
  tokensRawCssPath,
} from './render.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_OUT_DIR = path.resolve(__dirname, 'dist');

function parseArgs(argv) {
  let outDir = DEFAULT_OUT_DIR;
  let cname = process.env.DOCS_CNAME || '';
  let basePath = process.env.DOCS_BASE_PATH || '';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[++i]);
    } else if (argv[i] === '--cname' && argv[i + 1]) {
      cname = argv[++i];
    } else if (argv[i] === '--base-path' && argv[i + 1]) {
      basePath = argv[++i];
    }
  }
  return { outDir, cname, basePath };
}

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function collectDocsRoutes(docsContentDist) {
  const indexPath = path.join(docsContentDist, 'index.json');
  if (!fs.existsSync(indexPath)) {
    throw new Error(
      `[docs-export] Missing ${indexPath}. Run "pnpm docs:build" before exporting.`
    );
  }

  const rawIndex = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  const entries = Array.isArray(rawIndex)
    ? rawIndex
    : Array.isArray(rawIndex?.components)
      ? rawIndex.components
      : Array.isArray(rawIndex?.items)
        ? rawIndex.items
        : [];

  const componentSlugs = new Set();
  const scenarioIds = new Set();

  for (const entry of entries) {
    if (entry && typeof entry.slug === 'string' && entry.slug.trim()) {
      componentSlugs.add(entry.slug.trim());
    }
  }

  const componentsDir = path.join(docsContentDist, 'components');
  if (fs.existsSync(componentsDir)) {
    for (const file of fs.readdirSync(componentsDir)) {
      if (!file.endsWith('.json')) continue;
      const doc = JSON.parse(fs.readFileSync(path.join(componentsDir, file), 'utf8'));
      const slug = typeof doc?.slug === 'string' && doc.slug.trim() ? doc.slug.trim() : path.basename(file, '.json');
      componentSlugs.add(slug);
      for (const block of Array.isArray(doc?.blocks) ? doc.blocks : []) {
        if (block?.type === 'scenario' && typeof block.id === 'string' && block.id.trim()) {
          scenarioIds.add(block.id.trim());
        }
      }
    }
  }

  return {
    componentSlugs: [...componentSlugs].sort(),
    scenarioIds: [...scenarioIds].sort(),
  };
}

export async function exportStaticDocs(options = {}) {
  const outDir = path.resolve(options.outDir || DEFAULT_OUT_DIR);
  const appDists = options.appDists || APP_DISTS;
  const docsContentDist = options.docsContentDist || docsContentDistPath;
  const tokensCss = options.tokensCssPath || tokensCssPath;
  const rawTokensCss = options.tokensRawCssPath || tokensRawCssPath;
  const docsCss = options.docsCssPath || docsCssPath;
  const markdownRoot = options.docsMarkdownRoot || docsMarkdownRoot;
  const cname = String(options.cname || '').trim();
  const basePath = normalizeBasePath(options.basePath || '');

  if (!fs.existsSync(tokensCss)) {
    throw new Error(`[docs-export] Missing ${tokensCss}. Run "pnpm build" before exporting.`);
  }
  if (!fs.existsSync(docsCss)) {
    throw new Error(`[docs-export] Missing ${docsCss}.`);
  }

  const resolvedAppDists = {};
  for (const fw of FRAMEWORKS) {
    const rawDist = appDists[fw.id];
    const distRoot = rawDist ? resolveDistRoot(rawDist) : '';
    const indexHtml = distRoot ? path.join(distRoot, 'index.html') : '';
    if (!indexHtml || !fs.existsSync(indexHtml)) {
      throw new Error(
        `[docs-export] Missing built app for "${fw.id}" (${rawDist || 'undefined'}). Run "pnpm docs:build" first.`
      );
    }
    resolvedAppDists[fw.id] = distRoot;
  }

  const { componentSlugs, scenarioIds } = collectDocsRoutes(docsContentDist);

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // Prevent GitHub Pages Jekyll from ignoring _tokens/ and _docs/.
  writeFileEnsureDir(path.join(outDir, '.nojekyll'), '');

  if (cname) {
    writeFileEnsureDir(path.join(outDir, 'CNAME'), `${cname}\n`);
  }

  // Root landing page and 404 fallback.
  writeFileEnsureDir(path.join(outDir, 'index.html'), renderPickerHtml(appDists, { basePath }));
  writeFileEnsureDir(path.join(outDir, '404.html'), renderNotFoundHtml({ basePath }));

  // Shared stylesheets.
  fs.mkdirSync(path.join(outDir, '_tokens'), { recursive: true });
  fs.copyFileSync(tokensCss, path.join(outDir, '_tokens', 'styles.css'));
  fs.mkdirSync(path.join(outDir, '_docs'), { recursive: true });
  fs.copyFileSync(docsCss, path.join(outDir, '_docs', 'docs.css'));

  // Guides pages (/guides/ -> /guides/tokens, /guides/<slug>/index.html).
  writeFileEnsureDir(path.join(outDir, 'guides', 'index.html'), renderGuidesRedirectHtml({ basePath }));
  const exportedGuides = [];
  for (const item of GUIDE_ITEMS) {
    const html = await renderGuidePageHtml(item.slug, {
      markdownRoot,
      rawTokensCssPath: rawTokensCss,
      basePath,
    });
    if (!html) {
      throw new Error(`[docs-export] Failed to render guide "${item.slug}" (${item.file || 'tokens'}).`);
    }
    writeFileEnsureDir(path.join(outDir, 'guides', item.slug, 'index.html'), html);
    exportedGuides.push(item.slug);
  }

  // Copy all 5 framework SPAs and pre-generate route entry points for direct deep-links (HTTP 200).
  for (const fw of FRAMEWORKS) {
    const srcRoot = resolvedAppDists[fw.id];
    const destRoot = path.join(outDir, fw.id);
    fs.cpSync(srcRoot, destRoot, { recursive: true });

    const spaIndexHtml = fs.readFileSync(path.join(destRoot, 'index.html'), 'utf8');
    for (const slug of componentSlugs) {
      writeFileEnsureDir(path.join(destRoot, 'components', slug, 'index.html'), spaIndexHtml);
    }
    for (const scenarioId of scenarioIds) {
      writeFileEnsureDir(path.join(destRoot, 'scenarios', scenarioId, 'index.html'), spaIndexHtml);
    }
  }

  return {
    outDir,
    frameworks: FRAMEWORKS.map((fw) => fw.id),
    guides: exportedGuides,
    componentRoutes: componentSlugs.length,
    scenarioRoutes: scenarioIds.length,
    cname: cname || null,
    basePath: basePath || '/',
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { outDir, cname, basePath } = parseArgs(process.argv.slice(2));
  const result = await exportStaticDocs({ outDir, cname, basePath });
  console.log(
    `[docs-export] Exported static site to ${result.outDir} ` +
      `(base=${result.basePath}, ${result.frameworks.length} frameworks, ${result.guides.length} guides, ` +
      `${result.componentRoutes} component routes, ${result.scenarioRoutes} scenario routes` +
      `${result.cname ? `, CNAME=${result.cname}` : ''})`
  );
}
