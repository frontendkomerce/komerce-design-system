/**
 * Angular template fixes for structure that Mitosis output gets wrong on this target only.
 *
 * Projection: Angular fills only one `<ng-content>` per selector, so a component that renders
 * `children` in several `*ngIf` branches leaves every rendered branch but one empty. Each
 * repeated slot is hoisted once into an `<ng-template>` and stamped with `ngTemplateOutlet`.
 *
 * List items: an `<li>` root sits inside the `<kd-x>` host element, so the parent `<ol>`/`<ul>`
 * no longer has list-item children. The host becomes the list item (`role="listitem"`, or the
 * root's own `role`/`aria-hidden` bindings) and the inner `<li>` is presentational (`role="none"`).
 *
 * Event statements: Angular calls `preventDefault()` when a listener returns `false`, so a
 * Mitosis handler like `event.key === 'Enter' && …` blocked every other key (Space, Tab, typing)
 * and `!disabled && …` blocked link clicks. Logical statements end with `; true` instead.
 */
const NG_CONTENT_RE = /<ng-content(\s+select="[^"]*")?\s*>\s*<\/ng-content\s*>/g;
const LI_ROOT_RE = /(template:\s*`\s*<li\b|\brole="listitem")/;

export function hoistRepeatedProjections(code: string): string {
  const counts = new Map<string, number>();
  for (const m of code.matchAll(NG_CONTENT_RE)) counts.set(m[1] ?? '', (counts.get(m[1] ?? '') ?? 0) + 1);
  const repeated = [...counts].filter(([, n]) => n > 1).map(([select]) => select);
  if (repeated.length === 0) return code;
  const slotName = (select: string) => `__projection${repeated.indexOf(select)}`;
  const body = code.replace(NG_CONTENT_RE, (tag, select: string | undefined) =>
    repeated.includes(select ?? '') ? `<ng-container *ngTemplateOutlet="${slotName(select ?? '')}"></ng-container>` : tag
  );
  const templates = repeated.map((select) => `<ng-template #${slotName(select)}><ng-content${select}></ng-content></ng-template>`).join('');
  return body.replace(/(template:\s*`)/, `$1${templates}`);
}

export function hasListItemRoot(code: string): boolean {
  return LI_ROOT_RE.test(code);
}

export function promoteListItemHost(code: string): string {
  const root = code.match(/template:\s*`\s*<(?:li\b[^>]*|div\b[^>]*\brole="listitem"[^>]*)>/);
  if (!root || root.index === undefined) return code;
  const isDivListItem = /^template:\s*`\s*<div\b/.test(root[0]);
  const bound = (attr: string) => root[0].match(new RegExp(`\\s\\[attr\\.${attr}\\]="([^"]*)"`));
  const role = bound('role');
  const hidden = bound('aria-hidden');
  const inner = isDivListItem
    ? root[0].replace(/\srole="listitem"/, ' role="none"')
    : root[0].replace(/\s\[attr\.(role|aria-hidden)\]="[^"]*"/g, '').replace(/<li\b/, '<li role="none"');
  const out = code.slice(0, root.index) + inner + code.slice(root.index + root[0].length);
  if (/selector:\s*"[\w-]+-view"/.test(out)) return out;
  const host = [
    role ? `'[attr.role]': ${JSON.stringify(`(${role[1]}) ?? 'listitem'`)}` : 'role: "listitem"',
    hidden ? `'[attr.aria-hidden]': ${JSON.stringify(hidden[1])}` : '',
  ].filter(Boolean).join(', ');
  return out.replace(/(@Component\(\{)/, `$1\n  host: { ${host} },`);
}

// Inputs whose static attribute would otherwise also stay on the component element (Angular keeps
// static attributes on the host), duplicating ids, names, titles, roles or focus on top of the inner element.
const FORWARDED_HOST_ATTRS = new Map([['id', 'id'], ['name', 'name'], ['title', 'title'], ['role', 'role'], ['tabIndex', 'tabindex'], ['hidden', 'hidden']]);

export function clearForwardedHostAttrs(code: string): string {
  const inputs = new Set([...code.matchAll(/@Input\(\)\s+(?:set\s+)?(\w+)/g)].map((m) => m[1]!));
  const hostMatch = code.match(/host:\s*\{([^}]*)\}/);
  const hostBody = hostMatch ? hostMatch[1]! : '';
  const attrs = [...FORWARDED_HOST_ATTRS]
    .filter(([input, attr]) => inputs.has(input) && !new RegExp(`(^|[\\s,'"\\[.])${attr}\\b`).test(hostBody))
    .map(([, attr]) => `'[attr.${attr}]': 'null'`);
  if (attrs.length === 0) return code;
  if (hostMatch) {
    const body = hostBody.trim();
    return code.replace(hostMatch[0], `host: { ${body ? `${body}, ` : ''}${attrs.join(', ')} }`);
  }
  return code.replace(/(@Component\(\{)/, `$1\n  host: { ${attrs.join(', ')} },`);
}

const EVENT_BINDING_RE = /(\([\w.:-]+\)=")([^"]*)(")/g;
const INNER_TPL_LITERAL_RE = /\\`((?:[^\\`]|\\(?!`))*?)\\`/g;

function formatAngularStringConcat(rawBody: string): string {
  const parts: string[] = [];
  let lastIdx = 0;
  for (const m of rawBody.matchAll(/\\\$\{([^}]+)\}/g)) {
    const idx = m.index ?? 0;
    const lit = rawBody.slice(lastIdx, idx);
    if (lit.length > 0) parts.push(`'${lit.replace(/'/g, "\\\\'")}'`);
    parts.push(`(${m[1]})`);
    lastIdx = idx + m[0].length;
  }
  const tail = rawBody.slice(lastIdx);
  if (tail.length > 0) parts.push(`'${tail.replace(/'/g, "\\\\'")}'`);
  if (parts.length === 0) return "''";
  if (parts.length === 1 && !parts[0]!.startsWith("'")) return `'' + ${parts[0]}`;
  return parts.join(' + ');
}

export function neverReturnFalseFromEvents(code: string): string {
  return code.replace(/template:\s*`((?:[^`\\]|\\.)*)`/, (full, tpl: string) =>
    full.replace(
      tpl,
      tpl
        .replace(INNER_TPL_LITERAL_RE, (_m, body: string) => formatAngularStringConcat(body))
        .replace(EVENT_BINDING_RE, (m, open: string, body: string, close: string) =>
          /&&|\|\|/.test(body) && !/;\s*true\s*$/.test(body) ? `${open}${body.trimEnd()}; true${close}` : m
        )
    )
  );
}
