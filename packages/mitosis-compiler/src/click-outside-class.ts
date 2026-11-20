import {
  appendNamedImport,
  findClickOutsideSpec,
  findObjectLiteralRange,
  type ClickOutsideSpec,
} from './click-outside.js';

function buildVue2ClickOutsideBlock(spec: ClickOutsideSpec): string {
  const activeExpr = spec.hasStateDisabled
    ? 'Boolean((this as any).open && !(this as any).disabled && (this as any).state !== "disabled")'
    : 'Boolean((this as any).open && !(this as any).disabled)';
  const stateWatch = spec.hasStateDisabled
    ? '\n    state() {\n      (this as any).__syncClickOutside();\n    },'
    : '';
  return `
  mounted() {
    (this as any).__syncClickOutside();
  },
  beforeDestroy() {
    (this as any).__teardownClickOutside();
  },
  watch: {
    open() {
      (this as any).__syncClickOutside();
    },
    disabled() {
      (this as any).__syncClickOutside();
    },${stateWatch}
  },
  methods: {
    __teardownClickOutside() {
      if ((this as any).__cleanupClickOutside) {
        (this as any).__cleanupClickOutside();
        (this as any).__cleanupClickOutside = null;
      }
    },
    __syncClickOutside() {
      (this as any).__teardownClickOutside();
      const el = (this as any).$refs?.__rootRef;
      if (${activeExpr} && el) {
        (this as any).__cleanupClickOutside = registerClickOutside(el, () => {
          (this as any).onOpenChange?.(false);
        });
      }
    },
  },
`;
}

export function wireVue2ClickOutside(code: string): string {
  const spec = findClickOutsideSpec(code, 'interface');
  if (!spec) return code;
  let out = appendNamedImport(code, './utils', ['registerClickOutside']);
  out = out.replace(/(<template>\s*<div\b)/, '$1 ref="__rootRef"');
  const exportRange = findObjectLiteralRange(out, /export\s+default\s*\{/);
  if (!exportRange) return out;
  const body = out.slice(exportRange.bodyStart, exportRange.bodyEnd).trimEnd();
  const comma = body.length > 0 && !body.endsWith(',') ? ',' : '';
  return (
    out.slice(0, exportRange.bodyStart) +
    `${body}${comma}${buildVue2ClickOutsideBlock(spec)}` +
    out.slice(exportRange.bodyEnd)
  );
}

function buildAngularClickOutsideMembers(spec: ClickOutsideSpec): string {
  const activeExpr = spec.hasStateDisabled
    ? 'Boolean(this.open && !this.disabled && this.state !== "disabled")'
    : 'Boolean(this.open && !this.disabled)';
  return `
  private __viewInitialized = false;
  private __cleanupClickOutside: (() => void) | null = null;

  constructor(@Optional() private __elRef?: ElementRef) {}

  ngAfterViewInit(): void {
    this.__viewInitialized = true;
    this.__syncClickOutside();
  }

  ngOnChanges(): void {
    if (this.__viewInitialized) {
      this.__syncClickOutside();
    }
  }

  ngOnDestroy(): void {
    this.__teardownClickOutside();
  }

  private __teardownClickOutside(): void {
    if (this.__cleanupClickOutside) {
      this.__cleanupClickOutside();
      this.__cleanupClickOutside = null;
    }
  }

  private __syncClickOutside(): void {
    this.__teardownClickOutside();
    if (${activeExpr} && this.__elRef?.nativeElement) {
      this.__cleanupClickOutside = registerClickOutside(this.__elRef.nativeElement, () => {
        this.onOpenChange.emit(false);
      });
    }
  }
`;
}

export function wireAngularClickOutside(code: string): string {
  const spec = findClickOutsideSpec(code, 'interface');
  if (!spec) return code;
  let out = appendNamedImport(code, './utils', ['registerClickOutside']);
  out = appendNamedImport(out, '@angular/core', [
    'ElementRef',
    'Optional',
    'AfterViewInit',
    'OnChanges',
    'OnDestroy',
  ]);
  out = out.replace(
    /(export\s+default\s+class\s+[A-Za-z0-9_$]+)(\s*\{)/,
    '$1 implements AfterViewInit, OnChanges, OnDestroy$2'
  );
  const classMatch = out.match(/export\s+default\s+class\s+[A-Za-z0-9_$]+(?:\s+implements\s+[^{]+)?\s*\{/);
  if (!classMatch || classMatch.index === undefined) return out;
  const insertIdx = classMatch.index + classMatch[0].length;
  return out.slice(0, insertIdx) + buildAngularClickOutsideMembers(spec) + out.slice(insertIdx);
}
