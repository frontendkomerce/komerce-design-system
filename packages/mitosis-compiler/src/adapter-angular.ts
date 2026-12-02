import { clearForwardedHostAttrs, hoistRepeatedProjections, neverReturnFalseFromEvents, promoteListItemHost } from './angular-template.js';
import { collectAngularIconSlots, countIconSlotsInConditions, wireAngularIconSlots } from './icon-slots.js';
import ts from 'typescript';
import { angularSelector } from './angular-selectors.js';
import { extractDefaultPropsFromSource } from './adapter-vue3.js';
import { extractPropsInterfaceInfo } from './adapter-svelte.js';
import { appendNamedImport, findObjectLiteralRange } from './ast-helpers.js';
import { restoreSiblingOutputs } from './angular-outputs.js';

/** Property names of an object literal body; Mitosis may print every key on one line. */
function objectLiteralKeys(body: string): Set<string> {
  const sf = ts.createSourceFile('defaults.ts', `({${body}})`, ts.ScriptTarget.Latest, true);
  const keys = new Set<string>();
  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      for (const prop of node.properties) if (prop.name) keys.add(prop.name.getText(sf).replace(/^["']|["']$/g, ''));
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return keys;
}

function backfillDefaultPropsObject(code: string, sourceDefaults: Map<string, string>): string {
  const range = findObjectLiteralRange(code, /const\s+defaultProps\s*:\s*any\s*=\s*\{/);
  if (!range) return code;

  const body = code.slice(range.bodyStart, range.bodyEnd);
  const existingKeys = objectLiteralKeys(body);

  const additions: string[] = [];
  for (const [key, val] of sourceDefaults.entries()) {
    if (!existingKeys.has(key) && key !== 'children') {
      additions.push(`  ${key}: ${val},`);
    }
  }

  if (additions.length === 0) return code;
  const trimmed = body.trimEnd();
  const trailingComma = trimmed.length > 0 && !trimmed.endsWith(',') ? ',' : '';
  const augmented = `${trimmed}${trailingComma}\n${additions.join('\n')}\n`;
  return code.slice(0, range.bodyStart) + augmented + code.slice(range.bodyEnd);
}

function buildBackfilledInputs(
  candidateKeys: Set<string>,
  existingInputs: Set<string>,
  existingOutputs: Set<string>,
  outputSet: Set<string>,
  interfaceName: string,
  hasDefaultProps: boolean,
  sourceDefaults: Map<string, string>
): string {
  const lines: string[] = [];
  for (const key of candidateKeys) {
    if (key === 'children' || existingInputs.has(key) || existingOutputs.has(key)) {
      continue;
    }
    if (outputSet.has(key)) {
      lines.push(`  @Output() ${key} = new EventEmitter<any>();`);
      continue;
    }
    const hasDefault = hasDefaultProps && sourceDefaults.has(key);
    const init = hasDefault ? `defaultProps["${key}"]` : 'undefined';
    lines.push(`  @Input() ${key}: ${interfaceName}["${key}"] = ${init};`);
  }
  return lines.length > 0 ? lines.join('\n') + '\n' : '';
}

/**
 * Prefixes the selector (`kd-badge, badge`; native names like `button` stay `kd-button` only) and declares
 * `standalone: false`: the classic generator
 * declares components in an NgModule, which Angular 19+ rejects for (default) standalone components.
 */
function normalizeAngularComponentMeta(code: string): string {
  return code.replace(
    /@Component\(\s*\{([\s\S]*?)selector\s*:\s*["']([^"']+)["']/m,
    (_full, prefix: string, selector: string) => {
      const sel = selector.startsWith('kd-') ? selector : angularSelector(selector);
      const standalone = /\bstandalone\s*:/.test(prefix) ? '' : 'standalone: false, ';
      return `@Component({${prefix}${standalone}selector: "${sel}"`;
    }
  );
}

/**
 * `importMapper` for Mitosis' classic (NgModule) Angular generator. Its NgModule lists `<Name>Module`
 * for every composed sibling, but by default it drops `.lite` component imports entirely, leaving
 * those symbols undefined. Import exactly the module the NgModule references instead.
 */
export function mapAngularSiblingImport(
  _component: unknown,
  theImport: { path: string },
  values: { defaultImport?: string }
): string | undefined {
  const path = theImport.path.match(/^(\.{1,2}\/.+?)\.lite(?:\.[jt]sx?)?$/)?.[1];
  if (!path || !values.defaultImport) return undefined;
  return `import { ${values.defaultImport}Module } from "${path}";`;
}

const TEMPLATE_GLOBALS = ['Boolean', 'Number', 'String', 'Math', 'JSON', 'Array', 'Object'];

/**
 * Mitosis prints the DOM event as `event` inside `(output)="..."` bindings; Angular exposes it as `$event`,
 * typed as `Event` (so `$event.target.value` fails type-check without `$any`).
 */
function normalizeTemplateEvents(code: string): string {
  return code.replace(/template:\s*`([\s\S]*?)`/, (full, tpl: string) =>
    full.replace(
      tpl,
      tpl
        .replace(/\(focus\)="/g, '(focusin)="')
        .replace(/\(blur\)="/g, '(focusout)="')
        .replace(/(\([\w.-]+\)=")([^"]*)(")/g, (_m, open: string, body: string, close: string) =>
          `${open}${body.replace(/(?<![$\w.])event\b/g, '$event').replace(/\$event\.target\./g, '$any($event.target).')}${close}`
        )
    )
  );
}

/** HTML boolean attributes: present means true, so `false` must remove the attribute instead of printing "false". */
const BOOLEAN_ATTRIBUTES = ['disabled', 'checked', 'required', 'readonly', 'multiple', 'selected', 'hidden', 'open', 'autofocus', 'novalidate'];

/** Angular keeps `[attr.disabled]="false"` as `disabled="false"` (still disabled); only `null` removes it. */
function normalizeBooleanAttributes(code: string): string {
  const re = new RegExp(`\\[attr\\.(${BOOLEAN_ATTRIBUTES.join('|')})\\]="([^"]*)"`, 'gi');
  return code.replace(/template:\s*`([\s\S]*?)`/, (full, tpl: string) =>
    full.replace(
      tpl,
      tpl
        .replace(re, (_m, name: string, expr: string) => `[attr.${name.toLowerCase()}]="(${expr}) ? '' : null"`)
        .replace(/\[attr\.colSpan\]="([^"]*)"/g, (_m, expr: string) => `[attr.colspan]="(${expr}) && (${expr}) > 1 ? (${expr}) : null"`)
        .replace(/\[attr\.rowSpan\]="([^"]*)"/g, (_m, expr: string) => `[attr.rowspan]="(${expr}) && (${expr}) > 1 ? (${expr}) : null"`)
        .replace(/<(input|textarea|select)\b[^>]*>/gi, (tag) =>
          /\btype="hidden"/i.test(tag)
            ? tag
            : tag.replace(/\[attr\.value\]="([^"]*)"/g, (_m, expr: string) => `[value]="(${expr}) ?? ''"`)
        )
    )
  );
}

function rewriteOutputRefsInEventExpr(expr: string, outputSet: Set<string>, used: Set<string>): string {
  let out = '';
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i]!;
    if (ch === "'" || ch === '`') {
      const quote = ch;
      out += ch;
      i += 1;
      while (i < expr.length) {
        const c = expr[i]!;
        out += c;
        i += 1;
        if (c === '\\' && i < expr.length) { out += expr[i]!; i += 1; continue; }
        if (c === quote) break;
      }
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      while (i < expr.length && /[A-Za-z0-9_$]/.test(expr[i]!)) i += 1;
      const ident = expr.slice(start, i);
      if (outputSet.has(ident)) {
        const prevChar = expr.slice(0, start).trimEnd().slice(-1);
        const rest = expr.slice(i);
        const isPropAccess = prevChar === '.';
        const isObjKey = /^\s*:/.test(rest);
        const isDirectEmit = /^\s*\.\s*emit\b/.test(rest);
        const isEmitGuard = new RegExp(`^\\s*(?:&&|\\?)\\s*(?:this\\.)?${ident}\\.emit\\b`).test(rest);
        if (!isPropAccess && !isObjKey && !isDirectEmit && !isEmitGuard) {
          used.add(ident);
          out += `__emit_${ident}`;
          continue;
        }
      }
      out += ident;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function wrapAngularOutputCallbacks(code: string, outputSet: Set<string>): string {
  if (outputSet.size === 0) return code;
  const used = new Set<string>();
  const rewritten = code.replace(/template:\s*`([\s\S]*?)`/, (full, tpl: string) =>
    full.replace(
      tpl,
      tpl.replace(/(\([\w.:-]+\)=")([^"]*)(")/g, (_m, open: string, expr: string, close: string) =>
        `${open}${rewriteOutputRefsInEventExpr(expr, outputSet, used)}${close}`
      )
    )
  );
  if (used.size === 0) return rewritten;
  const members = [...used]
    .sort()
    .map((name) => `  protected readonly __emit_${name} = (value?: any) => this.${name}.emit(value);`)
    .join('\n');
  return rewritten.replace(/(export\s+default\s+class\s+[A-Za-z0-9_]+[^{]*\{\n)/, `$1${members}\n`);
}

/** Templates only see component members, so JS globals used there are exposed as readonly members. */
function templateGlobalMembers(code: string): string {
  const tpl = code.match(/template:\s*`([\s\S]*?)`/)?.[1] || '';
  return TEMPLATE_GLOBALS.filter((g) => new RegExp(`(?<![\\w.$])${g}\\s*[.(]`).test(tpl))
    .map((g) => `\n  protected readonly ${g} = ${g};\n`)
    .join('');
}

/**
 * Angular Target Framework Adapter (`adapter-angular.ts`)
 * 1. Backfills missing `@Input()` declarations from `<Name>Props` and `useDefaultProps`
 *    for components where props are passed as whole objects to headless helpers (e.g. `getTableState(props)`).
 * 2. Backfills any missing values into `const defaultProps = { ... }`.
 * 3. Normalizes component selector to include the `kd-` prefix (e.g. `kd-button, button`) and
 *    declares `standalone: false` so NgModule declarations compile on Angular 19+.
 * 4. Synthesizes `get props(): this { return this; }` (typed, so generic helpers keep input types) when templates reference `props`.
 * 5. Rewrites `event` to `$event` in output bindings and exposes JS globals used by the template.
 * 6. Binds HTML boolean attributes as `'' | null` so `false` removes them.
 */
export function adaptAngularOutput(rawCode: string, source?: string): string {
  if (!rawCode) return rawCode;

  const iconSlots = collectAngularIconSlots(rawCode);
  let code = countIconSlotsInConditions(
    restoreSiblingOutputs(normalizeBooleanAttributes(normalizeTemplateEvents(normalizeAngularComponentMeta(rawCode)))),
    'angular'
  )
    .replace(
      /\{\{\s*(icon|[a-zA-Z0-9_]+Icon)\s*\}\}/g,
      '<ng-container *ngIf="$1"><ng-container *ngComponentOutlet="$1"></ng-container></ng-container><ng-container *ngIf="!$1"><ng-content select="[$1],[slot=$1]"></ng-content></ng-container>'
    )
    .replace(
      /\{\{\s*(content|marker|prefix|suffix)\s*\}\}/g,
      '<ng-content select="[$1],[slot=$1]"></ng-content><ng-container *ngIf="$1">{{ $1 }}</ng-container>'
    )
    .replace(
      /(export\s+interface\s+\w+Props\s*\{)([\s\S]*?)(\})/m,
      (full, open: string, body: string, close: string) => {
        const stripped = body.replace(/^\s*children\s*\?\s*:\s*any\s*;?\s*$/gm, '');
        return stripped.trim().length > 0 ? `${open}${stripped}${close}` : full;
      }
    )
    .replace(/^\s*@Input\(\)\s+children\b[^\n]*\n?/gm, '')
    // `<Show when={props.children}>` guards projection; Prettier may split the closing tag (`</ng-container\n>`).
    .replace(/<ng-container\s+\*ngIf=["']children["']\s*>([\s\S]*?<ng-content[\s\S]*?<\/ng-container\s*>)/g, '<ng-container>$1');
  const ifaceInfo = extractPropsInterfaceInfo(source || code);
  const sourceDefaults = extractDefaultPropsFromSource(source);
  const outputSet = new Set<string>(ifaceInfo?.outputKeys || []);

  if (outputSet.size > 0) {
    code = code
      .replace(
        /^(\s*)@Input\([^)]*\)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*!?\s*:[^;\n]*;/gm,
        (full, indent: string, name: string) => (outputSet.has(name) ? `${indent}@Output() ${name} = new EventEmitter<any>();` : full)
      )
      .replace(/template:\s*`([\s\S]*?)`/, (full, tpl: string) =>
        full.replace(
          tpl,
          tpl
            .replace(/(?:this\.)?\b(on[A-Z]\w*)\s*&&\s*(?:this\.)?\1\(/g, (m, name: string) => (outputSet.has(name) ? `this.${name}.emit(` : m))
            .replace(/(?:this\.)?\b(on[A-Z]\w*)\?\.\(/g, (m, name: string) => (outputSet.has(name) ? `this.${name}.emit(` : m))
        )
      );
    code = wrapAngularOutputCallbacks(code, outputSet);
  }

  if (sourceDefaults.size > 0) {
    code = backfillDefaultPropsObject(code, sourceDefaults);
  }

  const candidateKeys = new Set<string>([
    ...(ifaceInfo?.keys || []),
    ...sourceDefaults.keys(),
  ]);

  const interfaceName = ifaceInfo?.interfaceName || 'any';
  const existingInputs = new Set<string>();
  const existingOutputs = new Set<string>();

  for (const m of code.matchAll(/@Input\([^)]*\)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g)) {
    existingInputs.add(m[1]!);
  }
  for (const m of code.matchAll(/@Output\([^)]*\)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g)) {
    existingOutputs.add(m[1]!);
  }

  const hasDefaultProps = /const\s+defaultProps\b/.test(code);
  const inputAdditions = buildBackfilledInputs(
    candidateKeys,
    existingInputs,
    existingOutputs,
    outputSet,
    interfaceName,
    hasDefaultProps,
    sourceDefaults
  );

  const classMatch = code.match(/export\s+default\s+class\s+[A-Za-z0-9_$]+\s*\{/);
  if (classMatch && classMatch.index !== undefined) {
    const insertIdx = classMatch.index + classMatch[0].length;
    let extraMembers = '';
    if (/\bprops\b/.test(code) && !/\bget\s+props\s*\(/.test(code)) {
      extraMembers += `\n  get props(): this {\n    return this;\n  }\n`;
    }
    extraMembers += templateGlobalMembers(code);
    if (inputAdditions) {
      extraMembers += `\n${inputAdditions}`;
    }
    if (extraMembers) {
      code = code.slice(0, insertIdx) + extraMembers + code.slice(insertIdx);
    }
    if (/@Input\(/.test(code)) {
      code = appendNamedImport(code, '@angular/core', ['Input']);
    }
    if (/@Output\(/.test(code)) {
      code = appendNamedImport(code, '@angular/core', ['Output', 'EventEmitter']);
    }
  }

  return wireAngularIconSlots(
    clearForwardedHostAttrs(neverReturnFalseFromEvents(hoistRepeatedProjections(promoteListItemHost(code)))),
    iconSlots,
    /\bbindControllerProps\b/.test(source || code)
  );
}
