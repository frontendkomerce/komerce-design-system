import { hasListItemRoot } from './angular-template.js';
import { controllerSpecName } from './controller-spec.js';
import { buildAngularIconSlots } from './icon-slots.js';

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
    inputs: names(/@Input\(\)\s+(\w+)/g),
    outputs: names(/@Output\(\)\s+(\w+)/g),
    projections: names(/<ng-content\s+select="([^"]+)"/g),
    iconSlots: names(/__hasSlot_(\w+)\s*=\s*false;/g),
  };
}

/** The host binds every input, so `undefined` (prop not passed) must fall back to the view default. */
function keepInputDefaults(code: string): string {
  return code.replace(
    /@Input\(\)\s+(\w+):\s*([^=;\n]+?)\s*=\s*defaultProps\["(\w+)"\];/g,
    (_m, name: string, type: string, key: string) => `@Input({ transform: (value: ${type}) => value ?? defaultProps["${key}"] }) ${name}: ${type} = defaultProps["${key}"];`
  );
}

export function renameAngularView(code: string, componentName: string): string {
  const tag = `kd-${toKebab(componentName)}`;
  return keepInputDefaults(code)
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

export function buildAngularHost(componentName: string, viewCode: string, publicKeys?: string[]): string {
  const tag = `kd-${toKebab(componentName)}`;
  const shape = readAngularViewShape(viewCode);
  const publicSet = publicKeys ? new Set(publicKeys) : null;
  const publicInputs = publicSet ? shape.inputs.filter((k) => publicSet.has(k)) : shape.inputs;
  const publicOutputs = publicSet ? shape.outputs.filter((k) => publicSet.has(k)) : shape.outputs;
  const selectorMatch = viewCode.match(new RegExp(`selector:\\s*"(${tag}(?:,\\s*[\\w-]+)?)"`));
  const inputDecls = publicInputs.map((k) => `  @Input() ${k}: any = undefined;`).join('\n');
  const outputDecls = publicOutputs.map((k) => `  @Output() ${k} = new EventEmitter<any>();`).join('\n');
  const { dirNames, directives, members } = buildAngularIconSlots(componentName, shape.iconSlots);
  const coreImports = [
    'ChangeDetectorRef',
    'Component',
    ...(dirNames.length ? ['ContentChild', 'Directive', 'ElementRef'] : []),
    'DoCheck',
    'EventEmitter',
    'Input',
    'NgModule',
    'OnDestroy',
    'Output',
  ].join(', ');
  const moduleMembers = [componentName, ...dirNames].join(', ');
  return `import { ${coreImports} } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ${componentName}ViewModule } from "./${componentName}View";
import { bindControllerProps, createInstanceId, disposeController, ${controllerSpecName(componentName)} } from "./utils";

const INPUTS = ${JSON.stringify(publicInputs)};
const OUTPUTS = ${JSON.stringify(publicOutputs)};

${directives ? `${directives}\n` : ''}@Component({
  standalone: false,
  selector: "${selectorMatch ? selectorMatch[1] : tag}",
  host: { style: "display: contents"${hasListItemRoot(viewCode) ? ', role: "listitem"' : ''} },
  template: \`${hostTemplate(tag, shape)}\`,
})
export default class ${componentName} implements DoCheck, OnDestroy {
${inputDecls}
${outputDecls}${members ? `\n${members}` : ''}
  r: Record<string, any> = {};
  private ctrlState: Record<string, any> = {};
  private autoId = createInstanceId("${tag}");

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnDestroy(): void {
    disposeController(this.ctrlState, ${controllerSpecName(componentName)});
  }

  ngDoCheck(): void {
    const self = this as unknown as Record<string, any>;
    const raw: Record<string, any> = {};
    for (const key of INPUTS) if (self[key] !== undefined) raw[key] = self[key];
    if (INPUTS.includes("id") && !raw.id) raw.id = this.autoId;
    for (const key of OUTPUTS) raw[key] = (value: unknown) => (self[key] as EventEmitter<any>).emit(value);
    this.r = bindControllerProps(raw, this.ctrlState, (updater) => {
      this.ctrlState = updater(this.ctrlState);
      this.cdr.markForCheck();
    }, ${controllerSpecName(componentName)});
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
