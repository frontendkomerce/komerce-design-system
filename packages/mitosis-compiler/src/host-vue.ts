import type { PropsInterfaceInfo } from './adapter-svelte.js';
import { controllerSpecName } from './controller-spec.js';

/** Vue 2 / Vue 3 controller hosts: own controller state and render `<Name>View` with resolved props. */
export function toKebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function renameVue2View(code: string, componentName: string): string {
  const tag = `kd-${toKebab(componentName)}`;
  return code.replace(new RegExp(`name:\\s*["']${tag}["']`), `name: "${tag}-view"`);
}

function buildVueTypedPropsBlock(
  componentName: string,
  propNames: string[],
  info?: PropsInterfaceInfo
): { ifaceName: string; typeImportSpec: string; utilsTypeImportLine: string; reexportLine: string; declBlock: string; propsObject: string } {
  const ifaceName = info?.interfaceName ?? `${componentName}Props`;
  const typeImports = info?.utilsTypeImports ?? [];
  const typeImportSpec = typeImports.length ? `, ${typeImports.map((t) => `type ${t}`).join(', ')}` : '';
  const utilsTypeImportLine = typeImports.length ? `import type { ${typeImports.join(', ')} } from './utils';\n` : '';
  const reexportLine = typeImports.length ? `export type { ${typeImports.join(', ')} };\n` : '';
  const declBlock = info?.declarationBlock ?? `export interface ${ifaceName} {\n${propNames.map((k) => `  ${k}?: any;`).join('\n')}\n}`;
  const entries = propNames.map((k) => `    ${k}: { type: null as unknown as PropType<${ifaceName}['${k}']> },`).join('\n');
  return { ifaceName, typeImportSpec, utilsTypeImportLine, reexportLine, declBlock, propsObject: `{\n${entries}\n  }` };
}

export function buildVue2Host(componentName: string, propNames: string[], info?: PropsInterfaceInfo): string {
  const tag = `kd-${toKebab(componentName)}`;
  const hasId = propNames.includes('id');
  const { ifaceName, utilsTypeImportLine, reexportLine, declBlock, propsObject } = buildVueTypedPropsBlock(componentName, propNames, info);
  return `<script lang="ts">
import type { DefineComponent, PropType } from 'vue';
import View from './${componentName}View.vue';
import { bindControllerProps, ${hasId ? 'createInstanceId, ' : ''}disposeController, syncControllerEffects, ${controllerSpecName(componentName)} } from './utils';
${utilsTypeImportLine}${reexportLine}
${declBlock}

export default {
  name: "${tag}",
  inheritAttrs: false,
  props: ${propsObject},
  data() {
    return { kdCtrlTick: 0 };
  },
  mounted(this: any) {
    syncControllerEffects(this.$el, this.kdRaw || {}, this.kdResolved, this.kdCtrlState, this.kdSetState, ${controllerSpecName(componentName)});
  },
  updated(this: any) {
    syncControllerEffects(this.$el, this.kdRaw || {}, this.kdResolved, this.kdCtrlState, this.kdSetState, ${controllerSpecName(componentName)});
  },
  beforeDestroy(this: any) {
    disposeController(this.kdCtrlState, ${controllerSpecName(componentName)});
  },
  created(this: any) {
    this.kdCtrlState = {};
    this.kdRaw = {};
${hasId ? `    this.kdAutoId = createInstanceId('${tag}', this.$root && this.$root !== this ? this.$root : undefined);\n` : ''}    this.kdSetState = (updater: (prev: Record<string, any>) => Record<string, any>) => {
      this.kdCtrlState = updater(this.kdCtrlState);
      this.kdCtrlTick += 1;
    };
  },
  computed: {
    kdResolved(this: any) {
      void this.kdCtrlTick;
      const raw: Record<string, any> = {};
      if (this.$attrs?.__store !== undefined) raw.__store = this.$attrs.__store;
      if (this.$attrs?.__overrides !== undefined) raw.__overrides = this.$attrs.__overrides;
      for (const key of Object.keys(this.$props)) {
        if (this.$props[key] !== undefined) raw[key] = this.$props[key];
      }
      const listeners = this.$listeners || {};
      for (const ev of Object.keys(listeners)) {
        const fn = listeners[ev];
        if (typeof fn !== 'function') continue;
        const camel = ev.replace(/-([a-zA-Z0-9])/g, (_: string, c: string) => c.toUpperCase());
        const key = /^on[A-Z]/.test(camel) ? camel : 'on' + camel.charAt(0).toUpperCase() + camel.slice(1);
        const prev = raw[key];
        raw[key] = typeof prev === 'function' ? (...args: any[]) => { prev(...args); fn(...args); } : fn;
      }
${propNames.includes('id') ? '      if (!raw.id) raw.id = this.kdAutoId;\n' : ''}      this.kdRaw = raw;
      return bindControllerProps(raw, this.kdCtrlState, this.kdSetState, ${controllerSpecName(componentName)});
    },
  },
  render(this: any, h: any) {
    const children = Object.keys(this.$slots).reduce((all: any[], name: string) => all.concat(this.$slots[name] || []), []);
    return h(View, { props: this.kdResolved, attrs: this.$attrs, on: this.$listeners, scopedSlots: this.$scopedSlots }, children);
  },
} as unknown as DefineComponent<${ifaceName}>;
</script>
`;
}

export function buildVue3Host(componentName: string, propNames: string[], info?: PropsInterfaceInfo): string {
  const tag = `kd-${toKebab(componentName)}`;
  const hasId = propNames.includes('id');
  const { typeImportSpec, reexportLine, declBlock, propsObject } = buildVueTypedPropsBlock(componentName, propNames, info);
  const vueImport = hasId
    ? `import * as _vue from 'vue';\nimport type { PropType } from 'vue';\nconst { defineComponent, getCurrentInstance, h, onBeforeUnmount, onMounted, onUpdated, shallowRef } = _vue;`
    : `import { defineComponent, h, onBeforeUnmount, onMounted, onUpdated, shallowRef, type PropType } from 'vue';`;
  return `<script lang="ts">
${vueImport}
import View from './${componentName}View.vue';
import { bindControllerProps, ${hasId ? 'createInstanceId, ' : ''}disposeController, syncControllerEffects, ${controllerSpecName(componentName)}${typeImportSpec} } from './utils';
${reexportLine}
${declBlock}

export default defineComponent({
  name: '${componentName}',
  inheritAttrs: false,
  props: ${propsObject},
  setup(props, { attrs, slots }) {
    let ctrlState: Record<string, any> = {};
    let lastRaw: Record<string, any> = {};
    let lastResolved: Record<string, any> = {};
    const viewRef = shallowRef<any>(null);
${hasId ? `    const _useId = (_vue as Record<string, any>).useId;\n    const autoId = typeof _useId === 'function' ? _useId() : createInstanceId('${tag}', getCurrentInstance()?.appContext?.app);\n` : ''}    const tick = shallowRef(0);
    const setCtrlState = (updater: (prev: Record<string, any>) => Record<string, any>) => {
      ctrlState = updater(ctrlState);
      tick.value += 1;
    };
    const syncEffects = () => {
      const v = viewRef.value;
      const el = v?.__kdEl?.value ?? v?.__kdEl ?? v?.$el ?? null;
      syncControllerEffects(el, lastRaw, lastResolved, ctrlState, setCtrlState, ${controllerSpecName(componentName)});
    };
    onMounted(syncEffects);
    onUpdated(syncEffects);
    onBeforeUnmount(() => disposeController(ctrlState, ${controllerSpecName(componentName)}));
    return () => {
      void tick.value;
      const raw: Record<string, any> = {};
      if (attrs.__store !== undefined) raw.__store = attrs.__store;
      if (attrs.__overrides !== undefined) raw.__overrides = attrs.__overrides;
      for (const key of Object.keys(props)) {
        if ((props as Record<string, any>)[key] !== undefined) raw[key] = (props as Record<string, any>)[key];
      }
${hasId ? "      if (!raw.id || String(raw.id).trim() === '') raw.id = (attrs.id as string) || autoId;\n" : ''}      lastRaw = raw;
      lastResolved = bindControllerProps(raw, ctrlState, setCtrlState, ${controllerSpecName(componentName)});
      return h(View as any, { ...attrs, ...lastResolved, ref: viewRef }, slots);
    };
  },
});
</script>
`;
}
