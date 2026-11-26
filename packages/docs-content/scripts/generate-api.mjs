import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultPkgRoot = path.resolve(__dirname, '..');
const defaultRepoRoot = path.resolve(defaultPkgRoot, '../..');

export const FRAMEWORKS = ['react', 'vue3', 'vue2', 'svelte', 'angular'];

function isInternalMember(member, sf) {
  const trivia = sf.text.slice(member.pos, member.getStart(sf));
  if (/\/\*\*[^]*?@internal\b[^]*?\*\//.test(trivia)) return true;
  const tags = ts.getJSDocTags(member);
  return tags.some((t) => t.tagName.text === 'internal');
}

function extractMemberJsDoc(member, sf) {
  let description = '';
  let defaultTag;
  const trivia = sf.text.slice(member.pos, member.getStart(sf));
  const match = trivia.match(/\/\*\*([\s\S]*?)\*\//);
  if (match) {
    const cleaned = match[1]
      .split('\n')
      .map((l) => l.replace(/^\s*\*\s?/, '').trim())
      .filter((l) => !l.startsWith('@'))
      .join(' ')
      .trim();
    if (cleaned) description = cleaned;
    const defMatch = match[1].match(/@default\s+([^\n*]+)/);
    if (defMatch) defaultTag = defMatch[1].trim();
  }
  for (const tag of ts.getJSDocTags(member)) {
    if (tag.tagName.text === 'default' && tag.comment) {
      defaultTag = typeof tag.comment === 'string' ? tag.comment.trim() : ts.getTextOfJSDocComment(tag.comment)?.trim();
    }
  }
  return { description, defaultTag };
}

function formatDefaultLiteral(raw) {
  if (raw === undefined || raw === 'undefined') return '-';
  const trimmed = String(raw).trim();
  if (!trimmed || trimmed === 'undefined' || trimmed === '__autoId') return '-';
  if (/^"[^"\\]*"$/.test(trimmed)) return `'${trimmed.slice(1, -1)}'`;
  return trimmed;
}

function parseObjectDefaultsFromAst(sf, predicate) {
  const map = new Map();
  const visit = (node) => {
    const obj = predicate(node, sf);
    if (obj && ts.isObjectLiteralExpression(obj)) {
      for (const prop of obj.properties) {
        if (ts.isPropertyAssignment(prop) && prop.name) {
          const key = prop.name.getText(sf).replace(/^['"]|['"]$/g, '');
          const val = formatDefaultLiteral(prop.initializer.getText(sf));
          if (val !== '-') map.set(key, val);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return map;
}

function extractVue2Defaults(sf) {
  const map = new Map();
  const visit = (node) => {
    if (ts.isPropertyAssignment(node) && node.name.getText(sf) === 'props' && ts.isObjectLiteralExpression(node.initializer)) {
      for (const p of node.initializer.properties) {
        if (!ts.isPropertyAssignment(p) || !ts.isObjectLiteralExpression(p.initializer)) continue;
        const key = p.name.getText(sf).replace(/^['"]|['"]$/g, '');
        const defProp = p.initializer.properties.find((sub) => ts.isPropertyAssignment(sub) && sub.name.getText(sf) === 'default');
        if (defProp && ts.isPropertyAssignment(defProp)) {
          const val = formatDefaultLiteral(defProp.initializer.getText(sf));
          if (val !== '-') map.set(key, val);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return map;
}

function readFirstExisting(paths) {
  for (const p of paths) {
    if (fs.existsSync(p)) return fs.readFileSync(p, 'utf-8');
  }
  return '';
}

export function extractDefaultsFromDist(libraryDir, fw, componentName) {
  const distDir = path.join(libraryDir, fw, 'dist');
  if (fw === 'react') {
    const code = readFirstExisting([path.join(distDir, `${componentName}.js`)]);
    const sf = ts.createSourceFile('comp.js', code, ts.ScriptTarget.Latest, true);
    return parseObjectDefaultsFromAst(sf, (n) =>
      ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken && n.left.getText(sf) === 'props' ? n.right : null
    );
  }
  if (fw === 'angular') {
    const code = readFirstExisting([path.join(distDir, `${componentName}View.js`), path.join(distDir, `${componentName}.js`)]);
    const sf = ts.createSourceFile('comp.js', code, ts.ScriptTarget.Latest, true);
    return parseObjectDefaultsFromAst(sf, (n) =>
      ts.isVariableDeclaration(n) && n.name.getText(sf) === 'defaultProps' ? n.initializer : null
    );
  }
  if (fw === 'vue3' || fw === 'vue2') {
    const sfc = readFirstExisting([path.join(distDir, `${componentName}View.vue`), path.join(distDir, `${componentName}.vue`)]);
    const script = sfc.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] || '';
    const sf = ts.createSourceFile('comp.ts', script, ts.ScriptTarget.Latest, true);
    if (fw === 'vue2') return extractVue2Defaults(sf);
    return parseObjectDefaultsFromAst(sf, (n) =>
      ts.isCallExpression(n) && n.expression.getText(sf) === 'withDefaults' && n.arguments.length > 1 ? n.arguments[1] : null
    );
  }
  const sfc = readFirstExisting([path.join(distDir, `${componentName}View.svelte`), path.join(distDir, `${componentName}.svelte`)]);
  const map = new Map();
  for (const m of sfc.matchAll(/^\s*export\s+let\s+([A-Za-z_$][A-Za-z0-9_$]*)(?:\s*:[^=;\n]+)?\s*=\s*([^;\n]+);/gm)) {
    const val = formatDefaultLiteral(m[2]);
    if (val !== '-') map.set(m[1], val);
  }
  return map;
}

export function extractPropsFromDistTypes(libraryDir, fw, componentName) {
  const distDir = path.join(libraryDir, fw, 'dist');
  const dtsPath =
    fw === 'react' || fw === 'angular' ? path.join(distDir, `${componentName}.d.ts`) : path.join(distDir, 'index.d.ts');
  if (!fs.existsSync(dtsPath)) {
    throw new Error(`[api-gen] Published type definition not found: ${dtsPath}`);
  }
  const source = fs.readFileSync(dtsPath, 'utf-8');
  const sf = ts.createSourceFile(dtsPath, source, ts.ScriptTarget.Latest, true);
  const ifaceName = `${componentName}Props`;
  const defaults = extractDefaultsFromDist(libraryDir, fw, componentName);
  const props = [];
  let foundInterface = false;

  for (const stmt of sf.statements) {
    if (ts.isInterfaceDeclaration(stmt) && stmt.name.text === ifaceName) {
      foundInterface = true;
      for (const member of stmt.members) {
        if (!ts.isPropertySignature(member) || !member.name || isInternalMember(member, sf)) continue;
        const name = member.name.getText(sf).replace(/^['"]|['"]$/g, '');
        const rawType = member.type ? member.type.getText(sf).replace(/\s+/g, ' ').trim() : 'any';
        const { description, defaultTag } = extractMemberJsDoc(member, sf);
        props.push({
          name,
          type: rawType,
          defaultValue: defaultTag ?? defaults.get(name) ?? '-',
          jsdocDescription: description,
        });
      }
      break;
    }
  }
  if (!foundInterface) {
    throw new Error(`[api-gen] Interface ${ifaceName} not found in ${dtsPath}`);
  }
  return props;
}

export function generateAndCheckComponentApi(componentName, options = {}) {
  const pkgRoot = options.pkgRoot || defaultPkgRoot;
  const repoRoot = options.repoRoot || defaultRepoRoot;
  const libraryDir = options.libraryDir || path.join(repoRoot, 'library');
  const outBaseDir = options.outDir || path.join(pkgRoot, 'dist', 'api');
  const descPath = path.join(pkgRoot, 'content', 'api', `${componentName}.json`);
  const descriptions =
    options.descriptions ?? (fs.existsSync(descPath) ? JSON.parse(fs.readFileSync(descPath, 'utf-8')) : {});

  const byFramework = new Map();
  const allPublicPropNames = new Set();

  for (const fw of FRAMEWORKS) {
    const props = extractPropsFromDistTypes(libraryDir, fw, componentName);
    byFramework.set(fw, props);
    for (const p of props) allPublicPropNames.add(p.name);
  }

  for (const key of Object.keys(descriptions)) {
    if (!allPublicPropNames.has(key)) {
      throw new Error(
        `[api-check] Hand-written description for "${componentName}.${key}" refers to a prop that does not exist in library/*/dist types.`
      );
    }
  }

  const TABLE_SUBCOMPONENTS = new Set([
    'TableHeader',
    'TableBody',
    'TableFooter',
    'TableHeaderRow',
    'TableBodyRow',
    'TableHeaderCell',
    'TableBodyCell',
    'TableCellValue',
    'TableNoHeaderCell',
    'TableNoBodyCell',
    'TableCheckboxHeaderCell',
    'TableCheckboxBodyCell',
    'TableExpandCell',
    'TableExpandableRow',
    'TableEmpty',
    'TableLoading',
    'TableVirtualSpacer',
  ]);
  const TABLE_COMMON_CELL_PROPS = new Set(['colSpan', 'rowSpan', 'sticky', 'bordered', 'className', 'children']);

  const result = {};
  for (const fw of FRAMEWORKS) {
    const props = byFramework.get(fw);
    const allRows = props.map((p) => {
      const description = (p.jsdocDescription || descriptions[p.name] || '').trim();
      if (!description) {
        throw new Error(
          `[api-check] Public prop "${componentName}.${p.name}" in library/${fw}/dist has no description.`
        );
      }
      return { name: p.name, type: p.type, default: p.defaultValue, description };
    });
    let rows = allRows;
    if (TABLE_SUBCOMPONENTS.has(componentName)) {
      const specificRows = allRows.filter((r) => !TABLE_COMMON_CELL_PROPS.has(r.name));
      rows =
        specificRows.length > 0
          ? specificRows
          : [
              {
                name: '(Prop umum)',
                type: '—',
                default: '—',
                description:
                  'Hanya menerima prop umum elemen/sel tabel (lihat tabel "Prop Umum Sel & Sub-komponen" di atas).',
              },
            ];
    }
    result[fw] = rows;
    if (!options.checkOnly) {
      const fwDir = path.join(outBaseDir, fw);
      fs.mkdirSync(fwDir, { recursive: true });
      fs.writeFileSync(path.join(fwDir, `${componentName}.json`), JSON.stringify(rows, null, 2) + '\n', 'utf-8');
    }
  }
  return result;
}

export function generateAllApis(options = {}) {
  const pkgRoot = options.pkgRoot || defaultPkgRoot;
  const apiContentDir = path.join(pkgRoot, 'content', 'api');
  if (!fs.existsSync(apiContentDir)) return [];
  const files = fs.readdirSync(apiContentDir).filter((f) => f.endsWith('.json'));
  const components = [];
  for (const file of files) {
    const componentName = path.basename(file, '.json');
    generateAndCheckComponentApi(componentName, options);
    components.push(componentName);
  }
  return components;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const checkOnly = process.argv.includes('--check');
  const built = generateAllApis({ checkOnly });
  console.log(`[docs-content] ${checkOnly ? 'Checked' : 'Generated'} API JSON for: ${built.join(', ')}`);
}
