import { extractPropsInterfaceInfo } from './adapter-svelte.js';

/**
 * Mitosis re-prints a Props interface with `/** @internal *\/` comments that shared a line in the
 * source attached as trailing comments of the previous member (`a?: string /** @internal *\/;`),
 * so `stripInternal` dropped the wrong members and kept the internal ones. The comments are
 * rebuilt from the source contract: each internal member gets its own leading JSDoc.
 */
export function placeInternalJsDoc(code: string, source?: string): string {
  const info = source ? extractPropsInterfaceInfo(source) : null;
  if (!info) return code;
  const internal = info.keys.filter((k) => !info.publicKeys.includes(k));
  const head = new RegExp(`export\\s+interface\\s+${info.interfaceName}\\b[^{]*\\{`).exec(code);
  if (!head) return code;
  const start = head.index + head[0].length;
  const end = code.indexOf('\n}', start);
  if (end < 0) return code;
  let body = code.slice(start, end).replace(/[ \t]*\/\*\*\s*@internal\s*\*\/[ \t]*\n?/g, '');
  for (const key of internal) {
    body = body.replace(new RegExp(`(\\n[ \\t]*)(${key}\\??:)`), '$1/** @internal */ $2');
  }
  return code.slice(0, start) + body + code.slice(end);
}
