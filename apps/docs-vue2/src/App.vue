<script>
import buttonBlocks from '@komerce-design/docs-content/button.json';
import ButtonBasicScenario from './scenarios/button/basic.vue';
import buttonBasicCode from './scenarios/button/basic.vue?raw';
import ToastBasicScenario from './scenarios/toast/basic.vue';
import toastBasicCode from './scenarios/toast/basic.vue?raw';
import AlertDialogBasicScenario from './scenarios/alert-dialog/basic.vue';
import alertDialogBasicCode from './scenarios/alert-dialog/basic.vue?raw';
import ProbeHostileView from './probe-v0/ProbeHostileView.vue';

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
  const probeMatch = clean.match(/^\/vue2\/probe\/(clean|hostile)$/);
  if (probeMatch) {
    return {
      mode: 'probe',
      probeMode: probeMatch[1],
      scenarioId: null,
      subpath: `probe/${probeMatch[1]}`,
    };
  }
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
  components: { ProbeHostileView },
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
  <ProbeHostileView
    v-if="route.mode === 'probe'"
    :mode="route.probeMode"
  />

  <div v-else-if="route.mode === 'fullscreen'" data-testid="fullscreen-scenario-root" class="kd:p-8">
    <component
      :is="getScenario(route.scenarioId).component"
      v-if="getScenario(route.scenarioId)"
    />
  </div>

  <div v-else>
    <header
      data-testid="docs-chrome-header"
      class="kd:sticky kd:top-0 kd:z-10 kd:border-b kd:border-border-default kd:bg-background-default kd:px-6 kd:py-3"
    >
      <div class="kd:mx-auto kd:flex kd:max-w-5xl kd:items-center kd:justify-between kd:gap-4">
        <div class="kd:flex kd:items-center kd:gap-3">
          <span class="kd:text-base kd:font-bold kd:text-foreground-default">Komerce Design System</span>
          <span
            data-testid="active-framework-badge"
            class="kd:rounded-kd-md kd:bg-secondary-default kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:text-kd-secondary-foreground"
          >{{ fw }}</span>
        </div>
        <nav aria-label="Pilih Framework" data-testid="framework-toggle" class="kd:flex kd:items-center kd:gap-1.5">
          <a
            v-for="item in frameworks"
            :key="item.id"
            :href="'/' + item.id + '/' + route.subpath"
            :data-testid="'fw-link-' + item.id"
            :data-active="item.id === fw ? 'true' : 'false'"
            :class="
              item.id === fw
                ? 'kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
                : 'kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
            "
          >{{ item.label }}</a>
        </nav>
      </div>
    </header>

    <main class="kd:mx-auto kd:max-w-5xl kd:px-6 kd:py-8">
      <template v-for="(block, idx) in blocks">
        <div
          v-if="block.type === 'prose'"
          :key="'prose-' + idx"
          data-testid="prose-block"
          class="kd:my-4 kd:space-y-3"
          v-html="block.html"
        />

        <section
          v-else-if="block.type === 'scenario' && getScenario(block.id)"
          :key="'scenario-' + block.id"
          :data-testid="'scenario-card-' + slugify(block.id)"
          class="kd:my-6 kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-5"
        >
          <div class="kd:mb-4 kd:flex kd:items-center kd:justify-between kd:gap-2">
            <h3 class="kd:m-0 kd:text-base kd:font-semibold kd:text-foreground-default">
              {{ getScenario(block.id).title }}
            </h3>
            <a
              :href="'/vue2/scenarios/' + block.id"
              :data-testid="'fullscreen-link-' + slugify(block.id)"
              class="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
            >Buka layar penuh</a>
          </div>

          <div
            :data-testid="'demo-box-' + slugify(block.id)"
            class="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-6"
          >
            <component :is="getScenario(block.id).component" />
          </div>

          <div class="kd:mt-4">
            <div class="kd:mb-1 kd:text-xs kd:font-medium kd:text-foreground-muted">
              Sumber: <code>{{ getScenario(block.id).relPath }}</code>
            </div>
            <pre
              :data-testid="'code-block-' + slugify(block.id)"
              class="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-muted kd:p-4 kd:text-xs kd:text-foreground-default"
            ><code>{{ getScenario(block.id).code }}</code></pre>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>
