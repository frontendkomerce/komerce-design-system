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
  const vue2ChipMount = spec.hasChipOverflow ? '\n    (this as any).__cleanupChipOverflow = observeDropdownChipOverflow((this as any).$refs?.__rootRef);' : '';
  const vue2ChipDestroy = spec.hasChipOverflow ? '\n    if ((this as any).__cleanupChipOverflow) { (this as any).__cleanupChipOverflow(); (this as any).__cleanupChipOverflow = null; }' : '';
  return `
  mounted() {
    (this as any).__syncClickOutside();${vue2ChipMount}
  },
  beforeDestroy() {
    (this as any).__teardownClickOutside();${vue2ChipDestroy}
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

function isTooltipClassCode(code: string): boolean {
  return /\bdata-floating-anchor\b/.test(code) && /\bexport\s+interface\s+TooltipProps\b/.test(code);
}

function wireVue2TooltipFloating(code: string): string {
  let out = appendNamedImport(code, './utils', ['registerClickOutside', 'setFloatingTriggerState', 'detachFloating']);
  out = out.replace(/(<template>\s*<span\b)/, '$1 ref="__rootRef"');
  const exportRange = findObjectLiteralRange(out, /export\s+default\s*\{/);
  if (!exportRange) return out;
  const body = out.slice(exportRange.bodyStart, exportRange.bodyEnd).trimEnd();
  const comma = body.length > 0 && !body.endsWith(',') ? ',' : '';
  const block = `
  mounted() {
    (this as any).__syncTooltipFloating();
  },
  beforeDestroy() {
    (this as any).__teardownTooltipOutside();
    const el = (this as any).$refs?.__rootRef;
    if (el) detachFloating(el);
  },
  watch: {
    open() { (this as any).__syncTooltipFloating(); },
    dismissed() { (this as any).__syncTooltipFloating(); },
    trigger() { (this as any).__syncTooltipFloating(); },
    position() { (this as any).__syncTooltipFloating(); },
    align() { (this as any).__syncTooltipFloating(); },
    anchor() { (this as any).__syncTooltipFloating(); },
  },
  methods: {
    __teardownTooltipOutside() {
      if ((this as any).__cleanupOutside) {
        (this as any).__cleanupOutside();
        (this as any).__cleanupOutside = null;
      }
    },
    __syncTooltipFloating() {
      (this as any).__teardownTooltipOutside();
      const el = (this as any).$refs?.__rootRef;
      if (!el) return;
      const isOpen = Boolean((this as any).open === true && !(this as any).dismissed);
      setFloatingTriggerState(el, { open: isOpen, anchor: (this as any).anchor, forceUpdate: isOpen }, { floatingSelector: '[role="tooltip"][data-floating]' });
      if (isOpen && (this as any).trigger === 'click') {
        (this as any).__cleanupOutside = registerClickOutside(el, () => {
          (this as any).onOpenChange?.(false);
        });
      }
    },
  },
`;
  return out.slice(0, exportRange.bodyStart) + `${body}${comma}${block}` + out.slice(exportRange.bodyEnd);
}

export function wireVue2ClickOutside(code: string): string {
  if (isTooltipClassCode(code)) return wireVue2TooltipFloating(code);
  const spec = findClickOutsideSpec(code, 'interface');
  if (!spec) return code;
  const vue2Utils = spec.hasDropdownKeyDown ? ['registerClickOutside', 'attachFloating', 'handleDropdownKeyDown'] : ['registerClickOutside', 'attachFloating'];
  if (spec.hasChipOverflow) vue2Utils.push('observeDropdownChipOverflow');
  let out = appendNamedImport(code, './utils', vue2Utils);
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
  const ngChipField = spec.hasChipOverflow ? '\n  private __cleanupChipOverflow: (() => void) | null = null;' : '';
  const ngChipMount = spec.hasChipOverflow ? '\n    this.__cleanupChipOverflow = observeDropdownChipOverflow(this.__elRef?.nativeElement);' : '';
  const ngChipDestroy = spec.hasChipOverflow ? '\n    if (this.__cleanupChipOverflow) { this.__cleanupChipOverflow(); this.__cleanupChipOverflow = null; }' : '';
  return `
  private __viewInitialized = false;
  private __cleanupClickOutside: (() => void) | null = null;${ngChipField}

  constructor(@Optional() private __elRef?: ElementRef) {}

  ngAfterViewInit(): void {
    this.__viewInitialized = true;
    this.__syncClickOutside();${ngChipMount}
  }

  ngOnChanges(): void {
    if (this.__viewInitialized) {
      this.__syncClickOutside();
    }
  }

  ngOnDestroy(): void {
    this.__teardownClickOutside();${ngChipDestroy}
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

function wireAngularTooltipFloating(code: string): string {
  let out = appendNamedImport(code, './utils', ['registerClickOutside', 'setFloatingTriggerState', 'detachFloating']);
  out = appendNamedImport(out, '@angular/core', ['ElementRef', 'Optional', 'AfterViewInit', 'OnChanges', 'OnDestroy']);
  out = out.replace(
    /(export\s+default\s+class\s+[A-Za-z0-9_$]+)(\s*\{)/,
    '$1 implements AfterViewInit, OnChanges, OnDestroy$2'
  );
  const classMatch = out.match(/export\s+default\s+class\s+[A-Za-z0-9_$]+(?:\s+implements\s+[^{]+)?\s*\{/);
  if (!classMatch || classMatch.index === undefined) return out;
  const insertIdx = classMatch.index + classMatch[0].length;
  const members = `
  private __viewInitialized = false;
  private __cleanupOutside: (() => void) | null = null;

  constructor(@Optional() private __elRef?: ElementRef) {}

  ngAfterViewInit(): void {
    this.__viewInitialized = true;
    this.__syncTooltipFloating();
  }

  ngOnChanges(): void {
    if (this.__viewInitialized) {
      this.__syncTooltipFloating();
    }
  }

  ngOnDestroy(): void {
    this.__teardownTooltipOutside();
    const el = this.__tooltipRoot();
    if (el) detachFloating(el);
  }

  private __tooltipRoot(): any {
    const host = this.__elRef?.nativeElement;
    return host?.querySelector?.('[data-floating-anchor]') ?? host ?? null;
  }

  private __teardownTooltipOutside(): void {
    if (this.__cleanupOutside) {
      this.__cleanupOutside();
      this.__cleanupOutside = null;
    }
  }

  private __syncTooltipFloating(): void {
    this.__teardownTooltipOutside();
    const el = this.__tooltipRoot();
    if (!el) return;
    const isOpen = Boolean((this as any).open === true && !(this as any).dismissed);
    setFloatingTriggerState(el, { open: isOpen, anchor: (this as any).anchor, forceUpdate: isOpen }, { floatingSelector: '[role="tooltip"][data-floating]' });
    if (isOpen && (this as any).trigger === 'click') {
      this.__cleanupOutside = registerClickOutside(el, () => {
        (this as any).onOpenChange?.emit?.(false);
      });
    }
  }
`;
  return out.slice(0, insertIdx) + members + out.slice(insertIdx);
}

export function wireAngularClickOutside(code: string): string {
  if (isTooltipClassCode(code)) return wireAngularTooltipFloating(code);
  const spec = findClickOutsideSpec(code, 'interface');
  if (!spec) return code;
  const vue2Utils = spec.hasDropdownKeyDown ? ['registerClickOutside', 'attachFloating', 'handleDropdownKeyDown'] : ['registerClickOutside', 'attachFloating'];
  if (spec.hasChipOverflow) vue2Utils.push('observeDropdownChipOverflow');
  let out = appendNamedImport(code, './utils', vue2Utils);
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
