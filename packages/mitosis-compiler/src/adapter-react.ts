/**
 * React Target Framework Adapter (`adapter-react.ts`)
 * 1. Normalizes JSX DOM attributes (`onInput` -> `onChange` on form controls, `colspan` -> `colSpan`).
 * 2. Rewrites `children?: any` to idiomatic `children?: React.ReactNode`.
 * 3. Injects `React.useId()` fallback for omitted/empty `props.id` when a static default exists.
 * 4. Wraps leaf components (`Button`, `InputText`, `InputTextArea`) in `React.forwardRef` with `...rest` forwarding.
 * 5. Wires `AlertDialog` (Portal + `createFocusTrap`) and click-outside dismissal (`InputDropdown`, `DatePicker`, `TimePicker`).
 * 6. Attaches imported sibling sub-components onto the root component via `Object.assign` for compound ergonomics.
 * 7. Wires `bindControllerProps` with `React.useState` when `bindControllerProps` is imported.
 */

import { appendNamedImport } from './ast-helpers.js';
import { controllerSpecName } from './controller-spec.js';

interface LeafForwardRefSpec {
  htmlAttrType: string;
  elementType: string;
  tag: 'button' | 'input' | 'textarea';
}

const LEAF_FORWARD_REF_SPECS: Record<string, LeafForwardRefSpec> = {
  Button: {
    htmlAttrType: 'React.ButtonHTMLAttributes<HTMLButtonElement>',
    elementType: 'HTMLButtonElement',
    tag: 'button',
  },
  InputText: {
    htmlAttrType: 'React.InputHTMLAttributes<HTMLInputElement>',
    elementType: 'HTMLInputElement',
    tag: 'input',
  },
  InputTextArea: {
    htmlAttrType: 'React.TextareaHTMLAttributes<HTMLTextAreaElement>',
    elementType: 'HTMLTextAreaElement',
    tag: 'textarea',
  },
};

const TYPE_ONLY_UTILS_EXPORTS = new Set([
  'A11yElement', 'A11yKeyboardEvent', 'GridDateTarget', 'CalendarRow', 'FloatingPlacement', 'ParsedFloatingPlacement',
  'SwipeDisplacement', 'DragTimerBag', 'DatePickerViewMode', 'DatePickerFormatArg', 'DatePickerSnapshot',
  'TimePickerFormatArg', 'TimePickerSnapshot', 'SliderSnapshot', 'InputSnapshot',
  'OtpSnapshot', 'DropdownSnapshot', 'FileSnapshot',
  'FormFieldState', 'FormControllerOptions', 'FormFieldRule', 'FormValidationMode',
  'FieldPath', 'FieldValue', 'FormErrors', 'FormValidatorContext', 'FormValidator',
  'FormValidateFilter', 'FormValidateResult', 'FormStateSnapshot', 'FormBindFieldOptions',
  'FormFieldBinding', 'FormCheckboxBinding', 'FormRadioBinding',
  'TableControllerOptions', 'TableComparator', 'TableRowMeta',
  'TableVirtualConfig', 'TableInfiniteConfig', 'VirtualWindowItem', 'VirtualWindowOptions', 'VirtualWindowResult', 'ScrollBottomMetrics',
  'OverlayControllerOptions', 'OverlayDialogState', 'OverlayToastEntry',
  'FloatingAttachOptions', 'FloatingTriggerPatch', 'TooltipControllerOptions', 'TooltipSnapshot', 'ChartPointHoverEvent',
  'ChartTooltipContext', 'ChartZoomRange',
  'ListMarkerType', 'ListDotTone', 'ListSize',
]);

function restoreTypeOnlyUtilsImports(code: string): string {
  return code.replace(
    /import\s*\{([^}]+)\}\s*from\s*["']\.\/utils["']\s*;/g,
    (_full, inner: string) => {
      const parts = inner
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          if (s.startsWith('type ')) return s;
          return TYPE_ONLY_UTILS_EXPORTS.has(s) ? `type ${s}` : s;
        });
      return `import { ${parts.join(', ')} } from "./utils";`;
    }
  );
}

function annotateUntypedStoreFunctions(code: string): string {
  return code.replace(
    /^(  function\s+[a-z][a-zA-Z0-9_]*\s*\()([^)]+)(\)\s*\{)/gm,
    (_full, prefix: string, params: string, suffix: string) => {
      const typed = params
        .split(',')
        .map((p) => {
          const trimmed = p.trim();
          if (!trimmed || trimmed.includes(':') || trimmed.includes('=')) return p;
          return `${trimmed}: any`;
        })
        .join(', ');
      return `${prefix}${typed}${suffix}`;
    }
  );
}

function injectReactUseId(code: string): string {
  const defaultBlockMatch = code.match(/(props\s*=\s*\{[\s\S]*?\.\.\.props,?\s*\};\n)/);
  if (!defaultBlockMatch) return code;
  const block = defaultBlockMatch[1]!;
  const ifaceMatch = code.match(/export\s+interface\s+\w+Props\s*\{[\s\S]*?\n\}/);
  if (!ifaceMatch || !/\bid\?\s*:/.test(ifaceMatch[0])) return code;

  const updatedBlock = block.replace(
    /^(\s*id\s*:\s*)(["'][^"']+["'])(\s*,?\s*)$/m,
    '$1__autoId$3'
  );
  if (/\bbindControllerProps\(__rawProps\b/.test(code)) {
    return code
      .replace(
        /(\n(\s*)const \[__ctrlState, __setCtrlState\] = React\.useState)/,
        '\n$2const __autoId = React.useId();$1'
      )
      .replace(
        'bindControllerProps(__rawProps,',
        "bindControllerProps(!__rawProps.id || String(__rawProps.id).trim() === '' ? { ...__rawProps, id: __autoId } : __rawProps,"
      )
      .replace(
        defaultBlockMatch[0],
        `${updatedBlock}  if (!props.id || String(props.id).trim() === '') props = { ...props, id: __autoId };\n`
      );
  }
  return code.replace(
    defaultBlockMatch[0],
    `const __autoId = React.useId();\n  ${updatedBlock}  if (!props.id || String(props.id).trim() === '') props = { ...props, id: __autoId };\n`
  );
}

function extractInterfaceKeys(code: string, interfaceName: string): string[] {
  const ifaceMatch = code.match(
    new RegExp(`export\\s+interface\\s+${interfaceName}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm')
  );
  if (!ifaceMatch) return [];
  const keys: string[] = [];
  for (const m of ifaceMatch[1]!.matchAll(/^\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\??\s*:/gm)) {
    keys.push(m[1]!);
  }
  return keys;
}

function applyReactForwardRefAndRest(code: string): string {
  const fnMatch = code.match(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(\s*(props|__rawProps)\s*:\s*\1Props\s*\)\s*\{/);
  if (!fnMatch) return code;
  const name = fnMatch[1]!;
  const paramName = fnMatch[2]!;
  const spec = LEAF_FORWARD_REF_SPECS[name];
  if (!spec) return code;

  const propsName = `${name}Props`;
  const ownKeys = extractInterfaceKeys(code, propsName);
  if (ownKeys.length === 0) return code;

  const omitUnion = ownKeys.map((k) => `'${k}'`).join(' | ');
  let out = code.replace(
    new RegExp(`export\\s+interface\\s+${propsName}\\s*\\{`),
    `export interface ${propsName} extends Omit<${spec.htmlAttrType}, ${omitUnion}> {`
  );

  out = out.replace(
    fnMatch[0],
    `const ${name} = React.forwardRef<${spec.elementType}, ${propsName}>(function ${name}(${paramName}, ref) {`
  );

  const destructure = ownKeys.map((k) => `${k}: _${k}`).join(', ');
  out = out.replace(
    /(\n\s*return\s*\()/,
    `\n  const { ${destructure}, ...rest } = props;$1`
  );

  out = out.replace(
    new RegExp(`<${spec.tag}(\\b)`),
    `<${spec.tag}$1 ref={ref} {...rest}`
  );

  out = out.replace(
    new RegExp(`\\n\\}\\s*\\n\\s*export\\s+default\\s+${name}\\s*;`),
    `\n});\n\nexport default ${name};`
  );

  return out;
}

function wireReactDialogPortal(code: string): string {
  if (!/\bfunction\s+Dialog\b/.test(code)) return code;
  let out = code;
  if (!/\bcreatePortal\b/.test(out)) {
    out = out.replace(
      /(import\s+\*\s+as\s+React\s+from\s+["']react["'];)/,
      '$1\nimport { createPortal } from "react-dom";'
    );
  }
  out = out.replace(
    /(\n\s*return\s*\()/,
    `\n  const __renderOverlay = (node: React.ReactNode) =>\n    !props.inline && typeof document !== "undefined" ? createPortal(node, document.body) : node;$1`
  );
  out = out.replace(
    /\{props\.open\s*\?\s*\(/,
    '{props.open ? __renderOverlay('
  );
  return out;
}

function attachReactControllerRootRef(code: string): string {
  if (!/\b__kdElRef\b/.test(code)) return code;
  const retIdx = code.indexOf('return (');
  if (retIdx === -1) return code;
  const head = code.slice(0, retIdx);
  const body = code.slice(retIdx);
  const tagRe = /<([a-z][a-z0-9-]*)(\b[^>]*?)(\/?>)/;
  const m = body.match(tagRe);
  if (!m || m.index === undefined) return code;
  const full = m[0];
  const tag = m[1]!;
  const attrs = m[2] ?? '';
  const close = m[3]!;
  const refAttrRe = /\bref=\{([^}]+)\}/;
  let nextTag: string;
  if (refAttrRe.test(attrs)) {
    const existing = attrs.match(refAttrRe)![1]!.trim();
    const merged = `ref={(__node: any) => { __kdElRef.current = __node; const __prev: any = ${existing}; if (typeof __prev === 'function') __prev(__node); else if (__prev) __prev.current = __node; }}`;
    nextTag = `<${tag}${attrs.replace(refAttrRe, merged)}${close}`;
  } else {
    nextTag = `<${tag} ref={__kdElRef as any}${attrs}${close}`;
  }
  return head + body.slice(0, m.index) + nextTag + body.slice(m.index + full.length);
}

export function adaptReactOutput(code: string): string {
  let out = code
    .replace(/\bcolspan=/g, 'colSpan=')
    .replace(/\browspan=/g, 'rowSpan=')
    .replace(/\bfor=/g, 'htmlFor=')
    .replace(/\bmaxLength="(\d+)"/g, 'maxLength={$1}')
    .replace(/\bchildren\s*\?\s*:\s*any\b/g, 'children?: React.ReactNode')
    .replace(/\b(content|marker|prefix|suffix)\s*\?\s*:\s*(?:any|unknown)\b/g, '$1?: React.ReactNode')
    .replace(/\b(icon|[a-zA-Z0-9_]+Icon)\s*\?\s*:\s*any\b/g, '$1?: React.ReactNode | React.ComponentType<any>')
    .replace(
      /\{props\.(icon|[a-zA-Z0-9_]+Icon)\}/g,
      "{props.$1 ? (typeof props.$1 === 'function' || (typeof props.$1 === 'object' && 'render' in props.$1 && !React.isValidElement(props.$1)) ? React.createElement(props.$1 as React.ComponentType<any>, { className: 'kd:h-4 kd:w-4 kd:shrink-0' }) : props.$1) : null}"
    );

  // Convert Mitosis `<input ... onInput={` and `<textarea ... onInput={` to idiomatic React `onChange={`
  out = out.replace(
    /(<(?:input|textarea)\b[\s\S]*?)\bonInput=\{/g,
    '$1onChange={'
  );

  // If component imports bindControllerProps from ./utils, inject React.useState controller hook
  if (/\bbindControllerProps\b/.test(out) && !/\b__setCtrlState\b/.test(out)) {
    const compNameMatch =
      out.match(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(\s*props\s*:/) ||
      out.match(/export\s+default\s+([A-Z][A-Za-z0-9_]*)\s*;/);
    if (compNameMatch) {
      const spec = controllerSpecName(compNameMatch[1]!);
      out = appendNamedImport(out, './utils', [spec, 'disposeController', 'syncControllerEffects']);
      const defaultBlockRe = /(\n(\s*)props\s*=\s*\{[\s\S]*?\.\.\.props,?\s*\};\n)/;
      if (defaultBlockRe.test(out)) {
        out = out
          .replace(
            /function\s+([A-Z][A-Za-z0-9_]*)\s*\(\s*props\s*:\s*([A-Z][A-Za-z0-9_]*Props)\s*\)\s*\{/,
            'function $1(__rawProps: $2) {'
          )
          .replace(
            defaultBlockRe,
            `\n$2const [__ctrlState, __setCtrlState] = React.useState<Record<string, any>>({});\n$2const __ctrlStateRef = React.useRef(__ctrlState);\n$2__ctrlStateRef.current = __ctrlState;\n$2const __kdElRef = React.useRef<HTMLElement | null>(null);\n$2let props = bindControllerProps(__rawProps, __ctrlState, __setCtrlState, ${spec});\n$2React.useEffect(() => { syncControllerEffects(__kdElRef.current, __rawProps, props, __ctrlStateRef.current, __setCtrlState, ${spec}); });\n$2React.useEffect(() => () => disposeController(__ctrlStateRef.current, ${spec}), []);$1`
          );
      }
    }
  }

  out = restoreTypeOnlyUtilsImports(out);
  out = annotateUntypedStoreFunctions(out);

  out = injectReactUseId(out);
  out = wireReactDialogPortal(out);
  out = applyReactForwardRefAndRest(out);
  out = attachReactControllerRootRef(out);

  // Attach imported sibling sub-components for React compound component pattern (e.g. Table.HeaderRow, Tabs.Item)
  const defaultExportMatch = out.match(/export\s+default\s+([A-Z][A-Za-z0-9_]*)\s*;/);
  if (defaultExportMatch) {
    const rootName = defaultExportMatch[1]!;
    const subImports: string[] = [];
    for (const m of out.matchAll(/import\s+([A-Z][A-Za-z0-9_]*)\s+from\s+["']\.\/([A-Z][A-Za-z0-9_]*)["']\s*;/g)) {
      const subName = m[1]!;
      if (subName !== rootName) subImports.push(subName);
    }
    if (subImports.length > 0 && !out.includes(`Object.assign(${rootName},`)) {
      const entries: string[] = [];
      const seenKeys = new Set<string>();
      for (const sub of subImports) {
        if (sub.startsWith(rootName) && sub.length > rootName.length) {
          const shortKey = sub.slice(rootName.length);
          if (/^[A-Z]/.test(shortKey) && !seenKeys.has(shortKey)) {
            seenKeys.add(shortKey);
            entries.push(`${shortKey}: ${sub}`);
          }
        }
        if (!seenKeys.has(sub)) {
          seenKeys.add(sub);
          entries.push(sub);
        }
      }
      out = out.replace(
        defaultExportMatch[0],
        `Object.assign(${rootName}, { ${entries.join(', ')} });\n\n${defaultExportMatch[0]}`
      );
    }
  }

  return out;
}
