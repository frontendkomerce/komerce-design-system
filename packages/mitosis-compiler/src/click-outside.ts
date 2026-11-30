export interface ClickOutsideSpec {
  componentName: 'InputDropdown' | 'DatePicker' | 'TimePicker';
  hasStateDisabled: boolean;
  hasDropdownKeyDown: boolean;
  hasChipOverflow?: boolean;
}

export const CLICK_OUTSIDE_SPECS: readonly ClickOutsideSpec[] = [
  { componentName: 'InputDropdown', hasStateDisabled: false, hasDropdownKeyDown: true, hasChipOverflow: true },
  { componentName: 'DatePicker', hasStateDisabled: false, hasDropdownKeyDown: false },
  { componentName: 'TimePicker', hasStateDisabled: false, hasDropdownKeyDown: false },
];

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

export function findClickOutsideSpec(code: string, mode: 'function' | 'interface'): ClickOutsideSpec | undefined {
  const names = CLICK_OUTSIDE_SPECS.map((s) => s.componentName).join('|');
  const re =
    mode === 'function'
      ? new RegExp(`\\bfunction\\s+(${names})\\b`)
      : new RegExp(`\\bexport\\s+interface\\s+(${names})Props\\b`);
  const match = code.match(re);
  return match ? CLICK_OUTSIDE_SPECS.find((s) => s.componentName === match[1]) : undefined;
}

function isTooltipCode(code: string, mode: 'function' | 'interface'): boolean {
  if (!/\bdata-floating-anchor\b/.test(code)) return false;
  return mode === 'function' ? /\bfunction\s+Tooltip\b/.test(code) : /\bexport\s+interface\s+TooltipProps\b/.test(code);
}

function wireReactTooltipFloating(code: string): string {
  let out = appendNamedImport(code, './utils', ['registerClickOutside', 'setFloatingTriggerState', 'detachFloating']);
  out = out.replace(
    /(\n\s*return\s*\()/,
    `\n  const __rootRef = React.useRef<HTMLSpanElement>(null);\n  const __onOpenChangeRef = React.useRef(props.onOpenChange);\n  __onOpenChangeRef.current = props.onOpenChange;\n  React.useEffect(() => {\n    const el = __rootRef.current;\n    if (!el) return;\n    const isOpen = props.open === true && !props.dismissed;\n    setFloatingTriggerState(el, { open: isOpen, anchor: props.anchor, forceUpdate: isOpen }, { floatingSelector: '[role="tooltip"][data-floating]' });\n    if (!isOpen || props.trigger !== 'click') return;\n    const __stopOutside = registerClickOutside(el, () => {\n      __onOpenChangeRef.current?.(false);\n    });\n    return () => {\n      __stopOutside();\n    };\n  }, [props.open, props.dismissed, props.trigger, props.position, props.align, props.anchor]);\n  React.useEffect(() => () => {\n    if (__rootRef.current) detachFloating(__rootRef.current);\n  }, []);$1`
  );
  return out.replace(/(\n\s*return\s*\(\s*<span\b)/, '$1 ref={__rootRef}');
}

function wireVue3TooltipFloating(code: string): string {
  let out = appendNamedImport(code, 'vue', ['ref', 'watch', 'onBeforeUnmount'], /(<script\s+setup[^>]*>\s*\n)/);
  out = appendNamedImport(out, './utils', ['registerClickOutside', 'setFloatingTriggerState', 'detachFloating']);
  const hookBlock = `const __rootRef = ref<HTMLElement | null>(null);
let __cleanupOutside: (() => void) | null = null;
const __teardownOutside = () => {
  if (__cleanupOutside) {
    __cleanupOutside();
    __cleanupOutside = null;
  }
};
watch(
  [() => Boolean(props.open === true && !props.dismissed), () => props.trigger, () => props.position, () => props.align, () => props.anchor, __rootRef],
  ([isOpen, trigger, _pos, _al, anchor, el]) => {
    __teardownOutside();
    if (!el) return;
    setFloatingTriggerState(el, { open: isOpen, anchor, forceUpdate: isOpen }, { floatingSelector: '[role="tooltip"][data-floating]' });
    if (isOpen && trigger === 'click') {
      __cleanupOutside = registerClickOutside(el, () => {
        props.onOpenChange?.(false);
      });
    }
  },
  { flush: 'post' }
);
onBeforeUnmount(() => {
  __teardownOutside();
  if (__rootRef.value) detachFloating(__rootRef.value);
});
`;
  out = out.replace(/(<\/script>)/, `${hookBlock}$1`);
  return out.replace(/(<template>\s*<span\b)/, '$1 ref="__rootRef"');
}

function wireSvelteTooltipFloating(code: string): string {
  const instScriptRe = /(<script(?![^>]*context=["']module["'])[^>]*>)([\s\S]*?)(<\/script>)/;
  const match = code.match(instScriptRe);
  if (!match) return code;
  let scriptBody = appendNamedImport(match[2]!, 'svelte', ['onDestroy'], /^(\s*)/);
  scriptBody = appendNamedImport(scriptBody, './utils', ['registerClickOutside', 'setFloatingTriggerState', 'detachFloating']);
  const hookBlock = `
  let __rootRef: HTMLElement | null = null;
  let __cleanupOutside: (() => void) | null = null;
  function __teardownOutside() {
    if (__cleanupOutside) {
      __cleanupOutside();
      __cleanupOutside = null;
    }
  }
  function __syncTooltipFloating(isOpen: boolean, trig: any, _pos: any, _al: any, anc: any, el: HTMLElement | null) {
    __teardownOutside();
    if (!el) return;
    setFloatingTriggerState(el, { open: isOpen, anchor: anc, forceUpdate: isOpen }, { floatingSelector: '[role="tooltip"][data-floating]' });
    if (isOpen && trig === 'click') {
      __cleanupOutside = registerClickOutside(el, () => {
        onOpenChange?.(false);
      });
    }
  }
  $: __syncTooltipFloating(Boolean(open === true && !dismissed), trigger, position, align, anchor, __rootRef);
  onDestroy(() => {
    __teardownOutside();
    if (__rootRef) detachFloating(__rootRef);
  });
`;
  const updatedScript = `${match[1]}${scriptBody.trimEnd()}\n${hookBlock}${match[3]}`;
  const afterIdx = match.index! + match[0].length;
  const templatePart = code.slice(afterIdx).replace(/<span\b/, '<span bind:this={__rootRef}');
  return code.slice(0, match.index) + updatedScript + templatePart;
}

export function wireReactClickOutside(code: string): string {
  if (isTooltipCode(code, 'function')) return wireReactTooltipFloating(code);
  const spec = findClickOutsideSpec(code, 'function');
  if (!spec) return code;
  const utilsSymbols = spec.hasDropdownKeyDown
    ? ['registerClickOutside', 'attachFloating', 'handleDropdownKeyDown']
    : ['registerClickOutside', 'attachFloating'];
  if (spec.hasChipOverflow) utilsSymbols.push('observeDropdownChipOverflow');
  let out = appendNamedImport(code, './utils', utilsSymbols);
  const disabledGuard = spec.hasStateDisabled
    ? 'props.disabled || props.state === "disabled"'
    : 'props.disabled';
  const deps = spec.hasStateDisabled ? 'props.open, props.disabled, props.state' : 'props.open, props.disabled';
  const chipEffect = spec.hasChipOverflow
    ? `\n  React.useEffect(() => observeDropdownChipOverflow(__rootRef.current), []);`
    : '';
  out = out.replace(
    /(\n\s*return\s*\()/,
    `\n  const __rootRef = React.useRef<HTMLDivElement>(null);\n  const __onOpenChangeRef = React.useRef(props.onOpenChange);\n  __onOpenChangeRef.current = props.onOpenChange;${chipEffect}\n  React.useEffect(() => {\n    if (!props.open || ${disabledGuard} || !__rootRef.current) return;\n    const __stopFloating = attachFloating(__rootRef.current);\n    const __stopOutside = registerClickOutside(__rootRef.current, () => {\n      __onOpenChangeRef.current?.(false);\n    });\n    return () => {\n      __stopOutside();\n      __stopFloating();\n    };\n  }, [${deps}]);$1`
  );
  const keyDownAttr = spec.hasDropdownKeyDown
    ? ' onKeyDown={(event) => handleDropdownKeyDown(event as any, __rootRef.current, Boolean(props.open), props.onOpenChange)}'
    : '';
  return out.replace(/(\n\s*return\s*\(\s*<div\b)/, `$1 ref={__rootRef}${keyDownAttr}`);
}

export function wireVue3ClickOutside(code: string): string {
  if (isTooltipCode(code, 'interface')) return wireVue3TooltipFloating(code);
  const spec = findClickOutsideSpec(code, 'interface');
  if (!spec) return code;
  let out = appendNamedImport(code, 'vue', spec.hasChipOverflow ? ['ref', 'watch', 'onMounted', 'onBeforeUnmount'] : ['ref', 'watch', 'onBeforeUnmount'], /(<script\s+setup[^>]*>\s*\n)/);
  const utilsSymbols = spec.hasDropdownKeyDown
    ? ['registerClickOutside', 'attachFloating', 'handleDropdownKeyDown']
    : ['registerClickOutside', 'attachFloating'];
  if (spec.hasChipOverflow) utilsSymbols.push('observeDropdownChipOverflow');
  out = appendNamedImport(out, './utils', utilsSymbols);
  const activeExpr = spec.hasStateDisabled
    ? 'Boolean(props.open && !props.disabled && props.state !== "disabled")'
    : 'Boolean(props.open && !props.disabled)';
  const keyDownBlock = spec.hasDropdownKeyDown
    ? `\nconst __onDropdownKeyDown = (event: KeyboardEvent) => {\n  handleDropdownKeyDown(event, __rootRef.value, Boolean(props.open), props.onOpenChange);\n};`
    : '';
  const chipMount = spec.hasChipOverflow
    ? `\nlet __cleanupChipOverflow: (() => void) | null = null;\nonMounted(() => { __cleanupChipOverflow = observeDropdownChipOverflow(__rootRef.value); });\nonBeforeUnmount(() => { __cleanupChipOverflow?.(); });`
    : '';
  const hookBlock = `const __rootRef = ref<HTMLElement | null>(null);
let __cleanupClickOutside: (() => void) | null = null;
const __teardownClickOutside = () => {
  if (__cleanupClickOutside) {
    __cleanupClickOutside();
    __cleanupClickOutside = null;
  }
};${chipMount}
watch(
  [() => ${activeExpr}, __rootRef],
  ([isOpen, el]) => {
    __teardownClickOutside();
    if (isOpen && el) {
      const stopOutside = registerClickOutside(el, () => {
        props.onOpenChange?.(false);
      });
      const stopFloating = attachFloating(el);
      __cleanupClickOutside = () => {
        stopOutside();
        stopFloating();
      };
    }
  },
  { flush: 'post' }
);
onBeforeUnmount(__teardownClickOutside);${keyDownBlock}
`;
  out = out.replace(/(<\/script>)/, `${hookBlock}$1`);
  const keyDownAttr = spec.hasDropdownKeyDown ? ' @keydown="__onDropdownKeyDown"' : '';
  return out.replace(/(<template>\s*<div\b)/, `$1 ref="__rootRef"${keyDownAttr}`);
}

export function wireSvelteClickOutside(code: string): string {
  if (isTooltipCode(code, 'interface')) return wireSvelteTooltipFloating(code);
  const spec = findClickOutsideSpec(code, 'interface');
  if (!spec) return code;
  const instScriptRe = /(<script(?![^>]*context=["']module["'])[^>]*>)([\s\S]*?)(<\/script>)/;
  const match = code.match(instScriptRe);
  if (!match) return code;
  let scriptBody = appendNamedImport(match[2]!, 'svelte', spec.hasChipOverflow ? ['onMount', 'onDestroy'] : ['onDestroy'], /^(\s*)/);
  const svelteUtils = spec.hasDropdownKeyDown ? ['registerClickOutside', 'attachFloating', 'handleDropdownKeyDown'] : ['registerClickOutside', 'attachFloating'];
  if (spec.hasChipOverflow) svelteUtils.push('observeDropdownChipOverflow');
  scriptBody = appendNamedImport(scriptBody, './utils', svelteUtils);
  const activeExpr = spec.hasStateDisabled
    ? 'Boolean(open && !disabled && state !== "disabled")'
    : 'Boolean(open && !disabled)';
  const svelteMount = spec.hasChipOverflow ? '\n  onMount(() => observeDropdownChipOverflow(__rootRef));' : '';
  const hookBlock = `
  let __rootRef: HTMLElement | null = null;
  let __cleanupClickOutside: (() => void) | null = null;${svelteMount}
  function __teardownClickOutside() {
    if (__cleanupClickOutside) {
      __cleanupClickOutside();
      __cleanupClickOutside = null;
    }
  }
  function __syncClickOutside(isOpen: boolean, el: HTMLElement | null) {
    __teardownClickOutside();
    if (isOpen && el) {
      const stopOutside = registerClickOutside(el, () => {
        onOpenChange?.(false);
      });
      const stopFloating = attachFloating(el);
      __cleanupClickOutside = () => {
        stopOutside();
        stopFloating();
      };
    }
  }
  $: __syncClickOutside(${activeExpr}, __rootRef);
  onDestroy(__teardownClickOutside);
`;
  const updatedScript = `${match[1]}${scriptBody.trimEnd()}\n${hookBlock}${match[3]}`;
  const afterIdx = match.index! + match[0].length;
  const keyDownAttr = spec.hasDropdownKeyDown
    ? ' on:keydown={(event) => handleDropdownKeyDown(event, __rootRef, Boolean(open), onOpenChange)}'
    : '';
  const templatePart = code.slice(afterIdx).replace(/<div\b/, `<div bind:this={__rootRef}${keyDownAttr}`);
  return code.slice(0, match.index) + updatedScript + templatePart;
}
