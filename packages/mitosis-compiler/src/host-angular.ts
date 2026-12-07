import { extractPropsInterfaceInfo, type PropsInterfaceInfo } from './adapter-svelte.js';
import { clearForwardedHostAttrs, hasListItemRoot } from './angular-template.js';
import { controllerSpecName } from './controller-spec.js';
import { buildAngularIconSlots } from './icon-slots.js';
import { placeInternalJsDoc } from './react-internal.js';

/** Angular controller host: owns controller state and renders `<kd-x-view>` with resolved inputs. */
interface AngularViewShape {
  inputs: string[];
  outputs: string[];
  projections: string[];
  iconSlots: string[];
}

function toKebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function readAngularViewShape(viewCode: string): AngularViewShape {
  const names = (re: RegExp) => [...new Set([...viewCode.matchAll(re)].map((m) => m[1]!))];
  return {
    inputs: names(/@Input\(\)\s+(?:set\s+)?(\w+)/g),
    outputs: names(/@Output\(\)\s+(\w+)/g),
    projections: names(/<ng-content\s+select="([^"]+)"/g),
    iconSlots: names(/__hasSlot_(\w+)\s*=\s*false;/g),
  };
}

/** The host binds every input, so `undefined` (prop not passed) must fall back to the view default. */
function keepInputDefaults(code: string): string {
  return code.replace(
    /@Input\(\)\s+(\w+):\s*([^=;\n]+?)\s*=\s*defaultProps\["(\w+)"\];/g,
    (_m, name: string, type: string, key: string) =>
      `private _${name}: ${type} = defaultProps["${key}"];\n  @Input() set ${name}(value: ${type}) {\n    this._${name} = value ?? defaultProps["${key}"];\n  }\n  get ${name}(): ${type} {\n    return this._${name};\n  }`
  );
}

export function renameAngularView(code: string, componentName: string, source?: string): string {
  const tag = `kd-${toKebab(componentName)}`;
  let out = placeInternalJsDoc(code, source);
  const info = source ? extractPropsInterfaceInfo(source) : null;
  if (info) {
    const internal = info.keys.filter((k) => !info.publicKeys.includes(k));
    for (const key of internal) {
      out = out.replace(new RegExp(`\\b${info.interfaceName}\\["${key}"\\]`, 'g'), 'any');
    }
  }
  return keepInputDefaults(out)
    .replace(/^(\s*)(__hasSlot_\w+\s*=\s*false;)/gm, '$1@Input() $2')
    .replace(new RegExp(`selector:\\s*"${tag}(?:,\\s*[\\w-]+)?"`), `selector: "${tag}-view"`)
    .replace(new RegExp(`\\b${componentName}Module\\b`, 'g'), `${componentName}ViewModule`)
    .replace(new RegExp(`\\b${componentName}\\b(?!Props|FormArg|State)`, 'g'), `${componentName}View`);
}

function hostTemplate(tag: string, shape: AngularViewShape): string {
  const inputs = shape.inputs.map((k) => `[${k}]="r.${k}"`);
  const slots = shape.iconSlots.map((s) => `[__hasSlot_${s}]="__hasSlot_${s}"`);
  const outputs = shape.outputs.map((k) => `(${k})="r.${k} && r.${k}($event)"`);
  const named = shape.projections.map((sel) => {
    const first = sel.split(',')[0]!;
    return `<ng-content select="${sel}" ngProjectAs="${first}"></ng-content>`;
  });
  return `<${tag}-view ${[...inputs, ...slots, ...outputs].join(' ')}><ng-content></ng-content>${named.join('')}</${tag}-view>`;
}

export function getKdBindFieldSource(): string {
  return `import {
  Directive, DoCheck, EventEmitter, Host, Inject, InjectionToken, Input, NgModule, OnChanges, OnDestroy, OnInit, Optional,
} from '@angular/core';

export const KD_FIELD_HOST = new InjectionToken<Record<string, any>>('KD_FIELD_HOST');

const BIND_INPUT_KEYS = ['name', 'value', 'checked', 'required', 'maxLength', 'disabled', 'error', 'errorMessage', 'validating'] as const;
const BIND_OUTPUT_KEYS = ['onValueChange', 'onCheckedChange', 'onBlur'] as const;

@Directive({
  standalone: false,
  selector: '[kdBindField]',
})
export class KdBindFieldDirective implements OnInit, OnChanges, DoCheck, OnDestroy {
  @Input('kdBindField') field?: Record<string, any> | null;
  private prev: Record<string, any> = {};
  private subs: Array<{ unsubscribe?: () => void }> = [];

  constructor(@Optional() @Host() @Inject(KD_FIELD_HOST) private host?: Record<string, any>) {}

  ngOnInit(): void {
    if (!this.host) return;
    for (const key of BIND_OUTPUT_KEYS) {
      const emitter = this.host[key] as EventEmitter<any> | undefined;
      if (emitter && typeof emitter.subscribe === 'function') {
        this.subs.push(emitter.subscribe((val: any) => {
          const fn = this.field?.[key];
          if (typeof fn === 'function') fn(val);
        }));
      }
    }
    this.syncInputs();
  }

  ngOnChanges(): void {
    this.syncInputs();
  }

  ngDoCheck(): void {
    this.syncInputs();
  }

  ngOnDestroy(): void {
    for (const s of this.subs) s.unsubscribe?.();
    this.subs = [];
  }

  private syncInputs(): void {
    if (!this.host || !this.field) return;
    for (const key of BIND_INPUT_KEYS) {
      const next = this.field[key];
      if (next !== undefined && !Object.is(this.prev[key], next)) {
        this.prev[key] = next;
        this.host[key] = next;
      }
    }
  }
}

@NgModule({
  declarations: [KdBindFieldDirective],
  exports: [KdBindFieldDirective],
})
export class KdBindFieldModule {}
`;
}

export function buildAngularHost(componentName: string, viewCode: string, publicKeys?: string[], info?: PropsInterfaceInfo): string {
  return clearForwardedHostAttrs(buildAngularHostSource(componentName, viewCode, publicKeys, info));
}

function buildAngularHostSource(componentName: string, viewCode: string, publicKeys?: string[], info?: PropsInterfaceInfo): string {
  const tag = `kd-${toKebab(componentName)}`;
  const shape = readAngularViewShape(viewCode);
  const publicSet = publicKeys ? new Set(publicKeys) : null;
  const publicInputs = publicSet ? shape.inputs.filter((k) => publicSet.has(k)) : shape.inputs;
  const publicOutputs = publicSet ? shape.outputs.filter((k) => publicSet.has(k)) : shape.outputs;
  const ifaceName = info?.interfaceName ?? `${componentName}Props`;
  const typeImports = info?.utilsTypeImports ?? [];
  const typeImportSpec = typeImports.length ? `, ${typeImports.map((t) => `type ${t}`).join(', ')}` : '';
  const reexportLine = typeImports.length ? `export type { ${typeImports.join(', ')} };\n` : '';
  const declBlock = info?.declarationBlock ?? `export interface ${ifaceName} {\n${publicInputs.map((k) => `  ${k}?: any;`).join('\n')}\n}`;
  const selectorMatch = viewCode.match(new RegExp(`selector:\\s*"(${tag}(?:,\\s*[\\w-]+)?)"`));
  const inputDecls = publicInputs.map((k) => `  @Input() ${k}: ${ifaceName}['${k}'] = undefined;`).join('\n');
  const outputDecls = publicOutputs.map((k) => `  @Output() ${k} = new EventEmitter<any>();`).join('\n');
  const { dirNames, directives, members } = buildAngularIconSlots(componentName, shape.iconSlots);
  const coreImports = [
    'AfterViewChecked',
    'ApplicationRef',
    'ChangeDetectorRef',
    'Component',
    ...(dirNames.length ? ['ContentChild', 'Directive'] : []),
    'DoCheck',
    'ElementRef',
    'EventEmitter',
    'forwardRef',
    'Input',
    'NgModule',
    'OnDestroy',
    'Optional',
    'Output',
  ].join(', ');
  const moduleMembers = [componentName, ...dirNames].join(', ');
  return `import { ${coreImports} } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ${componentName}ViewModule } from "./${componentName}View";
import { KD_FIELD_HOST } from "./KdBindField";
import { bindControllerProps, createInstanceId, disposeController, syncControllerEffects, ${controllerSpecName(componentName)}${typeImportSpec} } from "./utils";
${reexportLine}
${declBlock}

const INPUTS = ${JSON.stringify(publicInputs)};
const OUTPUTS = ${JSON.stringify(publicOutputs)};

${directives ? `${directives}\n` : ''}@Component({
  standalone: false,
  selector: "${selectorMatch ? selectorMatch[1] : tag}",
  host: { style: "display: contents"${hasListItemRoot(viewCode) ? ', role: "listitem"' : ''} },
  providers: [{ provide: KD_FIELD_HOST, useExisting: forwardRef(() => ${componentName}) }],
  template: \`${hostTemplate(tag, shape)}\`,
})
export default class ${componentName} implements DoCheck, AfterViewChecked, OnDestroy {
${inputDecls}
${outputDecls}${members ? `\n${members}` : ''}
  r: Record<string, any> = {};
  /** Helper bindings (e.g. bindTooltip()) spread as raw props; explicit inputs win. */
  @Input('kdBind') kdBind: Record<string, any> | null = null;
  private ctrlState: Record<string, any> = {};
  private lastRaw: Record<string, any> = {};
  private autoId: string;
  private setCtrlState = (updater: (prev: Record<string, any>) => Record<string, any>) => {
    this.ctrlState = updater(this.ctrlState);
    this.cdr.markForCheck();
  };

  constructor(private cdr: ChangeDetectorRef, private elRef: ElementRef, @Optional() appRef?: ApplicationRef) {
    this.autoId = createInstanceId("${tag}", appRef);
  }

  ngAfterViewChecked(): void {
    syncControllerEffects(this.elRef?.nativeElement ?? null, this.lastRaw, this.r, this.ctrlState, this.setCtrlState, ${controllerSpecName(componentName)});
  }

  ngOnDestroy(): void {
    disposeController(this.ctrlState, ${controllerSpecName(componentName)});
  }

  ngDoCheck(): void {
    const self = this as unknown as Record<string, any>;
    const raw: Record<string, any> = { ...(this.kdBind ?? {}) };
    for (const key of INPUTS) if (self[key] !== undefined) raw[key] = self[key];
    if (INPUTS.includes("id") && !raw.id) raw.id = this.autoId;
    for (const key of OUTPUTS) raw[key] = (value: unknown) => (self[key] as EventEmitter<any>).emit(value);
    this.lastRaw = raw;
    this.r = bindControllerProps(raw, this.ctrlState, this.setCtrlState, ${controllerSpecName(componentName)});
  }
}

@NgModule({
  declarations: [${moduleMembers}],
  imports: [CommonModule, ${componentName}ViewModule],
  exports: [${moduleMembers}],
})
export class ${componentName}Module {}
`;
}
