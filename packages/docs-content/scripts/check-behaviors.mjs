import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultPkgRoot = path.resolve(__dirname, '..');
const defaultRepoRoot = path.resolve(defaultPkgRoot, '../..');

export function extractE2eTestTitles(e2eFilePath) {
  if (!fs.existsSync(e2eFilePath)) {
    throw new Error(`[behavior-check] E2E test file not found: ${e2eFilePath}`);
  }
  const source = fs.readFileSync(e2eFilePath, 'utf-8');
  const sf = ts.createSourceFile(e2eFilePath, source, ts.ScriptTarget.Latest, true);
  const titles = new Set();

  const visit = (node) => {
    if (ts.isCallExpression(node) && node.arguments.length >= 1) {
      const expr = node.expression;
      const isTestCall =
        (ts.isIdentifier(expr) && expr.text === 'test') ||
        (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.expression) && expr.expression.text === 'test');
      const firstArg = node.arguments[0];
      if (isTestCall && ts.isStringLiteralLike(firstArg)) {
        titles.add(firstArg.text);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return titles;
}

export function verifyComponentBehaviors(slug, options = {}) {
  const pkgRoot = options.pkgRoot || defaultPkgRoot;
  const repoRoot = options.repoRoot || defaultRepoRoot;
  const behaviorPath = options.behaviorPath || path.join(pkgRoot, 'content', 'behaviors', `${slug}.json`);
  const e2ePath = options.e2ePath || path.join(repoRoot, 'e2e', `${slug}.e2e.ts`);
  const statusDir = options.statusDir || path.join(pkgRoot, 'dist', 'status');

  if (!fs.existsSync(behaviorPath)) {
    throw new Error(`[behavior-check] Behavior file not found: ${behaviorPath}`);
  }
  const rows = JSON.parse(fs.readFileSync(behaviorPath, 'utf-8'));
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error(`[behavior-check] Behavior file ${behaviorPath} must be a non-empty array.`);
  }

  const titles = extractE2eTestTitles(e2ePath);
  for (const row of rows) {
    if (!row.test || !titles.has(row.test)) {
      throw new Error(
        `[behavior-check] Row "${row.keys}" in behaviors/${slug}.json references test "${row.test || ''}" which is not found in e2e/${slug}.e2e.ts.`
      );
    }
  }

  const frameworks = options.frameworks || [];
  for (const fw of frameworks) {
    const statusPath = path.join(statusDir, `${fw}.json`);
    if (!fs.existsSync(statusPath)) {
      throw new Error(`[behavior-check] Status file not found for framework "${fw}": ${statusPath}`);
    }
    const statusJson = JSON.parse(fs.readFileSync(statusPath, 'utf-8'));
    const slugStatus = statusJson[slug];
    if (!slugStatus) {
      throw new Error(`[behavior-check] Status entry "${slug}" missing in ${statusPath}`);
    }
    for (const row of rows) {
      const state = slugStatus[row.test];
      if (state !== 'passed') {
        throw new Error(
          `[behavior-check] Behavior test "${row.test}" for ${slug} (${fw}) must pass, but got "${state || 'missing'}".`
        );
      }
    }
  }
  return { slug, count: rows.length, frameworks };
}

export function verifyAllBehaviors(options = {}) {
  const pkgRoot = options.pkgRoot || defaultPkgRoot;
  const behaviorsDir = path.join(pkgRoot, 'content', 'behaviors');
  const statusDir = options.statusDir || path.join(pkgRoot, 'dist', 'status');
  const files = fs.readdirSync(behaviorsDir).filter((f) => f.endsWith('.json'));

  let frameworks = options.frameworks;
  if (!frameworks) {
    const discovered = [];
    if (fs.existsSync(statusDir)) {
      for (const f of fs.readdirSync(statusDir).filter((x) => x.endsWith('.json'))) {
        const data = JSON.parse(fs.readFileSync(path.join(statusDir, f), 'utf-8'));
        if (Object.keys(data).length > 0) discovered.push(path.basename(f, '.json'));
      }
    }
    if (options.requireStatus && discovered.length === 0) {
      throw new Error('[behavior-check] No populated dist/status/<fw>.json files found.');
    }
    frameworks = discovered;
  }

  const results = [];
  for (const file of files) {
    const slug = path.basename(file, '.json');
    results.push(verifyComponentBehaviors(slug, { ...options, frameworks }));
  }
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const fwIdx = args.indexOf('--fw');
  const frameworks = fwIdx !== -1 && args[fwIdx + 1] ? args[fwIdx + 1].split(',').map((s) => s.trim()) : undefined;
  const requireStatus = args.includes('--require-status') || Boolean(frameworks);
  const res = verifyAllBehaviors({ frameworks, requireStatus });
  console.log(
    `[behavior-check] Verified ${res.length} behavior file(s) (${res.map((r) => `${r.slug}: ${r.count} rows, fw=[${r.frameworks.join(',')}]`).join('; ')})`
  );
}
