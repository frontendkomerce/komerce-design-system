<script>
import buttonBlocks from '@komerce-design/docs-content/button.json';
import ButtonBasicScenario from './scenarios/button/basic.vue';
import buttonBasicCode from './scenarios/button/basic.vue?raw';
import ToastBasicScenario from './scenarios/toast/basic.vue';
import toastBasicCode from './scenarios/toast/basic.vue?raw';
import AlertDialogBasicScenario from './scenarios/alert-dialog/basic.vue';
import alertDialogBasicCode from './scenarios/alert-dialog/basic.vue?raw';

const SCENARIO_MAP = {
  'button/basic': {
    title: 'Tombol Dasar & Event Handler',
    relPath: 'src/scenarios/button/basic.vue',
    component: ButtonBasicScenario,
    code: buttonBasicCode.trim(),
  },
  'toast/basic': {
    title: 'Pemicu Toast (Top-Right Viewport)',
    relPath: 'src/scenarios/toast/basic.vue',
    component: ToastBasicScenario,
    code: toastBasicCode.trim(),
  },
  'alert-dialog/basic': {
    title: 'Pemicu AlertDialog (Focus Trap & Escape)',
    relPath: 'src/scenarios/alert-dialog/basic.vue',
    component: AlertDialogBasicScenario,
    code: alertDialogBasicCode.trim(),
  },
};

const FRAMEWORKS = [
  { id: 'vue2', label: 'Vue 2.7' },
  { id: 'angular', label: 'Angular 14' },
];

function parseRoute(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/vue2/components/button';
  const fsMatch = clean.match(/^\/vue2\/scenarios\/([^/]+\/[^/]+)$/);
  if (fsMatch) {
    return {
      mode: 'fullscreen',
      scenarioId: fsMatch[1],
      subpath: `scenarios/${fsMatch[1]}`,
    };
  }
  const compMatch = clean.match(/^\/vue2\/(components\/.+)$/);
  return {
    mode: 'doc',
    scenarioId: null,
    subpath: compMatch ? compMatch[1] : 'components/button',
  };
}

export default {
  name: 'DocsVue2App',
  data() {
    const route = parseRoute(window.location.pathname);
    return {
      fw: 'vue2',
      frameworks: FRAMEWORKS,
      blocks: buttonBlocks,
      scenarioMap: SCENARIO_MAP,
      route,
    };
  },
  methods: {
    slugify(id) {
      return id.replace(/\//g, '-');
    },
    getScenario(id) {
      return this.scenarioMap[id] || null;
    },
  },
};
</script>

<template>
  <div v-if="route.mode === 'fullscreen'" data-testid="fullscreen-scenario-root" class="p-8">
    <component
      :is="getScenario(route.scenarioId).component"
      v-if="getScenario(route.scenarioId)"
    />
  </div>

  <div v-else>
    <header
      data-testid="docs-chrome-header"
      class="sticky top-0 z-10 border-b border-border-default bg-background-default px-6 py-3"
    >
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <span class="text-base font-bold text-foreground-default">Komerce Design System</span>
          <span
            data-testid="active-framework-badge"
            class="rounded-kd-md bg-secondary-default px-2 py-0.5 text-xs font-medium text-kd-secondary-foreground"
          >{{ fw }}</span>
        </div>
        <nav aria-label="Pilih Framework" data-testid="framework-toggle" class="flex items-center gap-1.5">
          <a
            v-for="item in frameworks"
            :key="item.id"
            :href="'/' + item.id + '/' + route.subpath"
            :data-testid="'fw-link-' + item.id"
            :data-active="item.id === fw ? 'true' : 'false'"
            :class="
              item.id === fw
                ? 'rounded-kd-md bg-primary-default px-3 py-1.5 text-xs font-semibold text-kd-primary-foreground no-underline'
                : 'rounded-kd-md border border-border-default bg-background-default px-3 py-1.5 text-xs font-medium text-foreground-default no-underline hover:bg-background-muted'
            "
          >{{ item.label }}</a>
        </nav>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-6 py-8">
      <template v-for="(block, idx) in blocks">
        <div
          v-if="block.type === 'prose'"
          :key="'prose-' + idx"
          data-testid="prose-block"
          class="my-4 space-y-3"
          v-html="block.html"
        />

        <section
          v-else-if="block.type === 'scenario' && getScenario(block.id)"
          :key="'scenario-' + block.id"
          :data-testid="'scenario-card-' + slugify(block.id)"
          class="my-6 rounded-kd-xl border border-border-default bg-background-default p-5"
        >
          <div class="mb-4 flex items-center justify-between gap-2">
            <h3 class="m-0 text-base font-semibold text-foreground-default">
              {{ getScenario(block.id).title }}
            </h3>
            <a
              :href="'/vue2/scenarios/' + block.id"
              :data-testid="'fullscreen-link-' + slugify(block.id)"
              class="text-xs font-medium text-primary-default underline"
            >Buka layar penuh</a>
          </div>

          <div
            :data-testid="'demo-box-' + slugify(block.id)"
            class="rounded-kd-lg border border-border-default bg-background-default p-6"
          >
            <component :is="getScenario(block.id).component" />
          </div>

          <div class="mt-4">
            <div class="mb-1 text-xs font-medium text-foreground-muted">
              Sumber: <code>{{ getScenario(block.id).relPath }}</code>
            </div>
            <pre
              :data-testid="'code-block-' + slugify(block.id)"
              class="rounded-kd-lg border border-border-default bg-background-muted p-4 text-xs text-foreground-default"
            ><code>{{ getScenario(block.id).code }}</code></pre>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>
