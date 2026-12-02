/** Small generic string/AST helpers shared by framework adapters. */
export function findObjectLiteralRange(
  code: string,
  prefixRegex: RegExp
): { start: number; bodyStart: number; bodyEnd: number } | null {
  const match = code.match(prefixRegex);
  if (!match || match.index === undefined) return null;
  const bodyStart = match.index + match[0].length;
  let depth = 1;
  let i = bodyStart;
  while (i < code.length && depth > 0) {
    if (code[i] === '{') depth++;
    else if (code[i] === '}') depth--;
    if (depth === 0) break;
    i++;
  }
  return depth === 0 ? { start: match.index, bodyStart, bodyEnd: i } : null;
}

export function appendNamedImport(
  code: string,
  modulePath: string,
  symbols: string[],
  insertAfterRe?: RegExp
): string {
  const escaped = modulePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const importRe = new RegExp(`import\\s*\\{([^}]+)\\}\\s*from\\s*["']${escaped}["']\\s*;?`);
  const allRe = new RegExp(`import\\s*\\{([^}]+)\\}\\s*from\\s*["']${escaped}["']\\s*;?`, 'g');
  const present = new Set<string>();
  for (const m of code.matchAll(allRe)) {
    for (const s of m[1]!.split(',').map((x) => x.trim()).filter(Boolean)) present.add(s);
  }
  const missing = symbols.filter((s) => !present.has(s));
  if (importRe.test(code)) {
    if (missing.length === 0) return code;
    return code.replace(importRe, (_full, existing: string) => {
      const current = existing.split(',').map((s) => s.trim()).filter(Boolean);
      for (const sym of missing) {
        if (!current.includes(sym)) current.push(sym);
      }
      return `import { ${current.join(', ')} } from "${modulePath}";`;
    });
  }
  return insertAfterRe
    ? code.replace(insertAfterRe, `$1import { ${symbols.join(', ')} } from "${modulePath}";\n`)
    : code;
}
