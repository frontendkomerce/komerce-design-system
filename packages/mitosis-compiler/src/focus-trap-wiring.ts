import { appendNamedImport, findObjectLiteralRange } from './click-outside.js';

/**
 * Focus trap and modal layer wiring for `Dialog` on Vue 2, Svelte and Angular (React and Vue 3
 * wire it in their adapters). The trap is (re)created whenever the open dialog surface appears
 * and released when it closes or the component unmounts; `createFocusTrap` restores previous focus.
 */
const DIALOG_SURFACE_RE = /(<div\b[^>]*?)(\s+aria-modal="true")/;

function isDialog(code: string): boolean {
  return /\bexport\s+interface\s+DialogProps\b/.test(code);
}

const VUE2_TRAP_BLOCK = `
  mounted() {
    (this as any).__syncFocusTrap();
  },
  updated() {
    (this as any).__syncFocusTrap();
  },
  beforeDestroy() {
    (this as any).__teardownFocusTrap();
  },
  methods: {
    __teardownFocusTrap() {
      if ((this as any).__cleanupFocusTrap) {
        (this as any).__cleanupFocusTrap();
        (this as any).__cleanupFocusTrap = null;
      }
      (this as any).__trapEl = null;
    },
    __syncFocusTrap() {
      const refEl = (this as any).$refs?.__dialogRef;
      const el = (this as any).open ? ((this as any).__trapEl && (this as any).__trapEl.isConnected !== false ? (this as any).__trapEl : refEl) : null;
      if (!el) {
        (this as any).__teardownFocusTrap();
        return;
      }
      syncDialogAria(el, (this as any).id);
      if ((this as any).__trapEl === el) return;
      (this as any).__teardownFocusTrap();
      (this as any).__trapEl = el;
      const stopLayer = (this as any).inline ? () => {} : openModalLayer(el.closest('[data-modal-layer]'), { portal: true, lockScroll: (this as any).lockScroll !== false });
      const stopTrap = createFocusTrap(el);
      (this as any).__cleanupFocusTrap = () => {
        stopLayer();
        stopTrap();
      };
    },
  },
`;

export function wireVue2AlertDialogTrap(code: string): string {
  if (!isDialog(code)) return code;
  let out = appendNamedImport(code, './utils', ['createFocusTrap', 'openModalLayer', 'syncDialogAria']);
  out = out.replace(DIALOG_SURFACE_RE, '$1 ref="__dialogRef"$2');
  const range = findObjectLiteralRange(out, /export\s+default\s*\{/);
  if (!range) return out;
  const body = out.slice(range.bodyStart, range.bodyEnd).trimEnd();
  const comma = body.length > 0 && !body.endsWith(',') ? ',' : '';
  return out.slice(0, range.bodyStart) + `${body}${comma}${VUE2_TRAP_BLOCK}` + out.slice(range.bodyEnd);
}

const SVELTE_TRAP_BLOCK = `
  let __dialogRef: HTMLElement | null = null;
  let __trapEl: HTMLElement | null = null;
  let __cleanupFocusTrap: (() => void) | null = null;
  function __teardownFocusTrap() {
    if (__cleanupFocusTrap) {
      __cleanupFocusTrap();
      __cleanupFocusTrap = null;
    }
    __trapEl = null;
  }
  afterUpdate(() => {
    const el = open ? (__trapEl && __trapEl.isConnected !== false ? __trapEl : __dialogRef) : null;
    if (!el) {
      __teardownFocusTrap();
      return;
    }
    syncDialogAria(el, id);
    if (__trapEl === el) return;
    __teardownFocusTrap();
    __trapEl = el;
    const stopLayer = inline ? () => {} : openModalLayer(el.closest('[data-modal-layer]') as HTMLElement | null, { portal: true, lockScroll: lockScroll !== false });
    const stopTrap = createFocusTrap(el);
    __cleanupFocusTrap = () => {
      stopLayer();
      stopTrap();
    };
  });
  onDestroy(__teardownFocusTrap);
`;

export function wireSvelteAlertDialogTrap(code: string): string {
  if (!isDialog(code)) return code;
  const instScriptRe = /(<script(?![^>]*context=["']module["'])[^>]*>)([\s\S]*?)(<\/script>)/;
  const match = code.match(instScriptRe);
  if (!match || match.index === undefined) return code;
  let scriptBody = appendNamedImport(match[2]!, 'svelte', ['afterUpdate', 'onDestroy'], /^(\s*)/);
  scriptBody = appendNamedImport(scriptBody, './utils', ['createFocusTrap', 'openModalLayer', 'syncDialogAria']);
  const script = `${match[1]}${scriptBody.trimEnd()}\n${SVELTE_TRAP_BLOCK}${match[3]}`;
  const template = code.slice(match.index + match[0].length).replace(DIALOG_SURFACE_RE, '$1 bind:this={__dialogRef}$2');
  return code.slice(0, match.index) + script + template;
}

const ANGULAR_TRAP_MEMBERS = `
  private __trapHost = inject(ElementRef);
  private __trapEl: HTMLElement | null = null;
  private __cleanupFocusTrap: (() => void) | null = null;

  ngAfterViewChecked(): void {
    const el = this.open
      ? (this.__trapEl && this.__trapEl.isConnected !== false
          ? this.__trapEl
          : (this.__trapHost.nativeElement as HTMLElement).querySelector<HTMLElement>('[aria-modal="true"]'))
      : null;
    if (!el) {
      this.__teardownFocusTrap();
      return;
    }
    syncDialogAria(el, this.id);
    if (this.__trapEl === el) return;
    this.__teardownFocusTrap();
    this.__trapEl = el;
    const stopLayer = this.inline ? () => {} : openModalLayer(el.closest<HTMLElement>('[data-modal-layer]'), { portal: true, lockScroll: this.lockScroll !== false });
    const stopTrap = createFocusTrap(el);
    this.__cleanupFocusTrap = () => {
      stopLayer();
      stopTrap();
    };
  }

  ngOnDestroy(): void {
    this.__teardownFocusTrap();
  }

  private __teardownFocusTrap(): void {
    if (this.__cleanupFocusTrap) {
      this.__cleanupFocusTrap();
      this.__cleanupFocusTrap = null;
    }
    this.__trapEl = null;
  }
`;

export function wireAngularAlertDialogTrap(code: string): string {
  if (!isDialog(code) || /\bngOnDestroy\b/.test(code)) return code;
  let out = appendNamedImport(code, './utils', ['createFocusTrap', 'openModalLayer', 'syncDialogAria']);
  out = appendNamedImport(out, '@angular/core', ['ElementRef', 'inject', 'AfterViewChecked', 'OnDestroy']);
  out = out.replace(/(export\s+default\s+class\s+[A-Za-z0-9_$]+)(\s+implements\s+([^{]+))?(\s*\{)/, (_m, head, _impl, list, brace) =>
    `${head} implements ${[list?.trim(), 'AfterViewChecked', 'OnDestroy'].filter(Boolean).join(', ')}${brace}`
  );
  const classMatch = out.match(/export\s+default\s+class\s+[A-Za-z0-9_$]+(?:\s+implements\s+[^{]+)?\s*\{/);
  if (!classMatch || classMatch.index === undefined) return out;
  const at = classMatch.index + classMatch[0].length;
  return out.slice(0, at) + ANGULAR_TRAP_MEMBERS + out.slice(at);
}
