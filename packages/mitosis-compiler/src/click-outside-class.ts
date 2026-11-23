import {
  appendNamedImport,
  findClickOutsideSpec,
  findObjectLiteralRange,
  type ClickOutsideSpec,
} from './click-outside.js';

const VUE2_KEYDOWN_METHOD = `    __onDropdownKeyDown(event: KeyboardEvent) {
      handleDropdownKeyDown(event as any, (this as any).$refs?.__rootRef, Boolean((this as any).open), (this as any).onOpenChange);
    },
`;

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
${spec.hasDropdownKeyDown ? VUE2_KEYDOWN_METHOD : ''}    __syncClickOutside() {
      (this as any).__teardownClickOutside();
      const el = (this as any).$refs?.__rootRef;
      if (${activeExpr} && el) {
        const stopOutside = registerClickOutside(el, () => {
          (this as any).onOpenChange?.(false);
        });
        const stopFloating = attachFloating(el);
        (this as any).__cleanupClickOutside = () => {
          stopOutside();
          stopFloating();
        };
      }
    },
  },
`;
}

export function wireVue2ClickOutside(code: string): string {
  const spec = findClickOutsideSpec(code, 'interface');
  if (!spec) return code;
  let out = appendNamedImport(code, './utils', spec.hasDropdownKeyDown ? ['registerClickOutside', 'attachFloating', 'handleDropdownKeyDown'] : ['registerClickOutside', 'attachFloating']);
  const keyDownAttr = spec.hasDropdownKeyDown ? ' @keydown="__onDropdownKeyDown"' : '';
  out = out.replace(/(<template>\s*<div\b)/, `$1 ref="__rootRef"${keyDownAttr}`);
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

const ANGULAR_KEYDOWN_METHOD = `  __onDropdownKeyDown(event: KeyboardEvent): void {
    handleDropdownKeyDown(event as any, this.__elRef?.nativeElement, Boolean(this.open), (open: boolean) => this.onOpenChange.emit(open));
  }

`;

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

${spec.hasDropdownKeyDown ? ANGULAR_KEYDOWN_METHOD : ''}  private __syncClickOutside(): void {
    const active = ${activeExpr};
    if (active === Boolean(this.__cleanupClickOutside)) return;
    this.__teardownClickOutside();
    if (active && this.__elRef?.nativeElement) {
      const stopOutside = registerClickOutside(this.__elRef.nativeElement, () => {
        this.onOpenChange.emit(false);
      });
      const stopFloating = attachFloating(this.__elRef.nativeElement);
      this.__cleanupClickOutside = () => {
        stopOutside();
        stopFloating();
      };
    }
  }
`;
}

export function wireAngularClickOutside(code: string): string {
  const spec = findClickOutsideSpec(code, 'interface');
  if (!spec) return code;
  let out = appendNamedImport(code, './utils', spec.hasDropdownKeyDown ? ['registerClickOutside', 'attachFloating', 'handleDropdownKeyDown'] : ['registerClickOutside', 'attachFloating']);
  if (spec.hasDropdownKeyDown) out = out.replace(/(template:\s*`\s*<div\b)/, '$1 (keydown)="__onDropdownKeyDown($event)"');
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
