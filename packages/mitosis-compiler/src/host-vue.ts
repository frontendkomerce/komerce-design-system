import { controllerSpecName } from './controller-spec.js';

/** Vue 2 / Vue 3 controller hosts: own controller state and render `<Name>View` with resolved props. */
export function toKebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function renameVue2View(code: string, componentName: string): string {
  const tag = `kd-${toKebab(componentName)}`;
  return code.replace(new RegExp(`name:\\s*["']${tag}["']`), `name: "${tag}-view"`);
}

export function buildVue2Host(componentName: string, propNames: string[]): string {
  const tag = `kd-${toKebab(componentName)}`;
  return `<script>
import View from './${componentName}View.vue';
import { bindControllerProps, createInstanceId, disposeController, ${controllerSpecName(componentName)} } from './utils';

export default {
  name: "${tag}",
  inheritAttrs: false,
  props: ${JSON.stringify(propNames)},
  data() {
    return { kdCtrlTick: 0 };
  },
  beforeDestroy() {
    disposeController(this.kdCtrlState, ${controllerSpecName(componentName)});
  },
  created() {
    this.kdCtrlState = {};
    this.kdAutoId = createInstanceId('${tag}');
  },
  computed: {
    kdResolved() {
      void this.kdCtrlTick;
      const raw = {};
      for (const key of Object.keys(this.$props)) {
        if (this.$props[key] !== undefined) raw[key] = this.$props[key];
      }
      const listeners = this.$listeners || {};
      for (const ev of Object.keys(listeners)) {
        const fn = listeners[ev];
        if (typeof fn !== 'function') continue;
        const camel = ev.replace(/-([a-zA-Z0-9])/g, (_, c) => c.toUpperCase());
        const key = /^on[A-Z]/.test(camel) ? camel : 'on' + camel.charAt(0).toUpperCase() + camel.slice(1);
        const prev = raw[key];
        raw[key] = typeof prev === 'function' ? (...args) => { prev(...args); fn(...args); } : fn;
      }
${propNames.includes('id') ? '      if (!raw.id) raw.id = this.kdAutoId;\n' : ''}      return bindControllerProps(raw, this.kdCtrlState, (updater) => {
        this.kdCtrlState = updater(this.kdCtrlState);
        this.kdCtrlTick += 1;
      }, ${controllerSpecName(componentName)});
    },
  },
  render(h) {
    const children = Object.keys(this.$slots).reduce((all, name) => all.concat(this.$slots[name] || []), []);
    return h(View, { props: this.kdResolved, attrs: this.$attrs, on: this.$listeners, scopedSlots: this.$scopedSlots }, children);
  },
};
</script>
`;
}

export function buildVue3Host(componentName: string, propNames: string[]): string {
  const tag = `kd-${toKebab(componentName)}`;
  const hasId = propNames.includes('id');
  return `<script lang="ts">
import { defineComponent, h, onBeforeUnmount, shallowRef } from 'vue';
import View from './${componentName}View.vue';
import { bindControllerProps, ${hasId ? 'createInstanceId, ' : ''}disposeController, ${controllerSpecName(componentName)} } from './utils';

export default defineComponent({
  name: '${componentName}',
  inheritAttrs: false,
  props: ${JSON.stringify(propNames)},
  setup(props, { attrs, slots }) {
    let ctrlState: Record<string, any> = {};
${hasId ? `    const autoId = createInstanceId('${tag}');\n` : ''}    const tick = shallowRef(0);
    const setCtrlState = (updater: (prev: Record<string, any>) => Record<string, any>) => {
      ctrlState = updater(ctrlState);
      tick.value += 1;
    };
    onBeforeUnmount(() => disposeController(ctrlState, ${controllerSpecName(componentName)}));
    return () => {
      void tick.value;
      const raw: Record<string, any> = {};
      for (const key of Object.keys(props)) {
        if ((props as Record<string, any>)[key] !== undefined) raw[key] = (props as Record<string, any>)[key];
      }
${hasId ? "      if (!raw.id || String(raw.id).trim() === '') raw.id = (attrs.id as string) || autoId;\n" : ''}      return h(View as any, { ...attrs, ...bindControllerProps(raw, ctrlState, setCtrlState, ${controllerSpecName(componentName)}) }, slots);
    };
  },
});
</script>
`;
}
