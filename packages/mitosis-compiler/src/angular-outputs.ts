/**
 * Mitosis' Angular generator turns `onClose={...}` on a child component into `(close)="..."`,
 * but design-system components emit through `@Output() onClose`. On `kd-*` sibling tags every
 * event binding therefore maps back to its `on<Name>` output; DOM events stay on native tags.
 */
function findTagEnd(code: string, from: number): number {
  let quote: string | null = null;
  for (let i = from; i < code.length; i++) {
    const ch = code[i]!;
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

const toOutputName = (event: string) => (/^on[A-Z]/.test(event) ? event : `on${event.charAt(0).toUpperCase()}${event.slice(1)}`);

export function restoreSiblingOutputs(code: string): string {
  let out = '';
  let cursor = 0;
  const tagRe = /<kd-[a-z0-9-]+\b/g;
  for (let m = tagRe.exec(code); m; m = tagRe.exec(code)) {
    const end = findTagEnd(code, m.index);
    if (end < 0) break;
    const tag = code.slice(m.index, end).replace(/(\s)\(([A-Za-z][\w]*)\)=/g, (_full, ws: string, event: string) => `${ws}(${toOutputName(event)})=`);
    out += code.slice(cursor, m.index) + tag;
    cursor = end;
    tagRe.lastIndex = end;
  }
  return out + code.slice(cursor);
}
