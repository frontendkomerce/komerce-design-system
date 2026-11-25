<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import {
  Badge,
  Card,
  Divider,
  SidebarNav,
  SidebarSection,
  Table,
  TableBodyCell,
  TableBodyRow,
  TableHeaderCell,
  TableHeaderRow,
  Topbar,
} from '@komerce-design/vue3';
import docsData from 'virtual:docs-content-vue3';
import { FRAMEWORKS, SCENARIO_MAP, parseRoute } from './scenarios/registry.js';

const fw = 'vue3';
const frameworks = FRAMEWORKS;
const route = ref(parseRoute(window.location.pathname));

function onPopState() {
  route.value = parseRoute(window.location.pathname);
}

onMounted(() => window.addEventListener('popstate', onPopState));
onBeforeUnmount(() => window.removeEventListener('popstate', onPopState));

const sidebarGroups = computed(() => {
  const groups = new Map();
  const sorted = [...(docsData.indexList || [])].sort(
    (a, b) => (a.order ?? 999) - (b.order ?? 999)
  );
  for (const item of sorted) {
    const family = item.family || 'Komponen';
    if (!groups.has(family)) groups.set(family, []);
    groups.get(family).push(item);
  }
  return Array.from(groups.entries()).map(([family, items]) => ({ family, items }));
});

const activeDoc = computed(() => {
  if (route.value.mode !== 'component' || !route.value.slug) return null;
  return docsData.components[route.value.slug] || null;
});

function getScenario(id) {
  return SCENARIO_MAP[id] || null;
}

function getFrameworkHref(targetFw) {
  return route.value.subpath ? `/${targetFw}/${route.value.subpath}` : `/${targetFw}/`;
}

function getApiRows(componentName) {
  return docsData.apiTables[componentName] || [];
}

function getKeyboardRows(slug) {
  const key = String(slug || activeDoc.value?.slug || '').toLowerCase();
  return docsData.keyboardTables[key] || [];
}

function formatKeys(keys) {
  return Array.isArray(keys) ? keys.join(' / ') : String(keys || '');
}

function getStatusEntries(slug) {
  const key = String(slug || activeDoc.value?.slug || '').toLowerCase();
  const raw = docsData.statusMap?.[key] || docsData.statusMap?.[slug];
  if (!raw) return null;
  if (Array.isArray(raw)) {
    return raw.length > 0 ? raw : null;
  }
  const entries = Object.entries(raw).map(([title, status]) => ({ title, status }));
  return entries.length > 0 ? entries : null;
}
</script>

<template>
  <div
    v-if="route.mode === 'fullscreen'"
    data-testid="fullscreen-scenario-root"
    class="kd:p-8"
  >
    <component
      :is="getScenario(route.scenarioId).component"
      v-if="getScenario(route.scenarioId)"
    />
  </div>

  <div v-else class="kd:min-h-screen kd:bg-background-default kd:text-foreground-default">
    <Topbar
      data-testid="docs-header"
      aria-label="Header Dokumentasi"
      class-name="kd:sticky kd:top-0 kd:z-10 kd:justify-between kd:px-6"
    >
      <div class="kd:flex kd:items-center kd:gap-3">
        <a
          href="/vue3/"
          class="kd:text-base kd:font-bold kd:text-foreground-default kd:no-underline"
        >Komerce Design System</a>
        <Badge variant="secondary" data-testid="active-framework-badge">{{ fw }}</Badge>
      </div>
      <nav
        aria-label="Pilih Framework"
        data-testid="fw-toggle"
        class="kd:flex kd:items-center kd:gap-1.5"
      >
        <a
          v-for="item in frameworks"
          :key="item.id"
          :href="getFrameworkHref(item.id)"
          :data-testid="'fw-link-' + item.id"
          :data-active="item.id === fw ? 'true' : 'false'"
          :aria-current="item.id === fw ? 'page' : undefined"
          :class="
            item.id === fw
              ? 'kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
              : 'kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
          "
        >{{ item.label }}</a>
      </nav>
    </Topbar>

    <div class="kd:mx-auto kd:flex kd:max-w-5xl kd:gap-6 kd:px-6 kd:py-6">
      <SidebarNav
        data-testid="docs-sidebar"
        aria-label="Daftar Komponen"
        class-name="kd:w-60 kd:shrink-0 kd:flex-none kd:border-r kd:border-border-default kd:pr-4"
      >
        <a
          href="/vue3/"
          data-testid="sidebar-link-home"
          :class="
            route.mode === 'home'
              ? 'kd:w-full kd:rounded-kd-md kd:bg-primary-subtle kd:px-2.5 kd:py-1.5 kd:text-sm kd:font-semibold kd:text-primary-subtle-foreground kd:no-underline'
              : 'kd:w-full kd:rounded-kd-md kd:px-2.5 kd:py-1.5 kd:text-sm kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
          "
        >Beranda</a>
        <Divider />
        <SidebarSection
          v-for="group in sidebarGroups"
          :key="group.family"
          :label="group.family"
        >
          <a
            v-for="item in group.items"
            :key="item.slug"
            :href="'/vue3/components/' + item.slug"
            :data-testid="'sidebar-link-' + item.slug"
            :class="
              route.slug === item.slug
                ? 'kd:w-full kd:rounded-kd-md kd:bg-primary-subtle kd:px-2.5 kd:py-1.5 kd:text-sm kd:font-semibold kd:text-primary-subtle-foreground kd:no-underline'
                : 'kd:w-full kd:rounded-kd-md kd:px-2.5 kd:py-1.5 kd:text-sm kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
            "
          >{{ item.title }}</a>
        </SidebarSection>
      </SidebarNav>

      <main data-testid="docs-main" class="kd:min-w-0 kd:flex-1">
        <div v-if="route.mode === 'home'" data-testid="docs-home" class="kd:space-y-4">
          <h1 class="kd:text-2xl kd:font-bold kd:text-foreground-default">
            Dokumentasi Komerce Design System (Vue 3.5)
          </h1>
          <p class="kd:text-sm kd:text-foreground-muted">
            Dokumentasi interaktif berbasis runtime Vue 3.5 asli tanpa iframe. Setiap komponen diimpor langsung dari
            <code>@komerce-design/vue3</code> menggunakan kontrak CSS V0.
          </p>
          <div class="kd:space-y-3">
            <div v-for="group in sidebarGroups" :key="'home-' + group.family" class="kd:space-y-2">
              <h2 class="kd:text-base kd:font-semibold kd:text-foreground-default">{{ group.family }}</h2>
              <div class="kd:flex kd:flex-wrap kd:gap-3">
                <Card
                  v-for="item in group.items"
                  :key="'card-' + item.slug"
                  class-name="kd:max-w-xs"
                >
                  <div class="kd:flex kd:items-center kd:justify-between kd:gap-2">
                    <a
                      :href="'/vue3/components/' + item.slug"
                      :data-testid="'home-component-link-' + item.slug"
                      class="kd:text-sm kd:font-semibold kd:text-primary-default kd:underline"
                    >{{ item.title }}</a>
                    <Badge variant="outline">{{ group.family }}</Badge>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="activeDoc" class="kd:space-y-6">
          <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
            <div class="kd:flex kd:items-center kd:gap-2">
              <Badge variant="outline">{{ activeDoc.family }}</Badge>
              <a
                v-if="activeDoc.apg"
                :href="activeDoc.apg"
                data-testid="apg-link"
                target="_blank"
                rel="noopener noreferrer"
                class="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
              >Spesifikasi WAI-ARIA APG</a>
            </div>
          </div>

          <template v-for="(block, idx) in activeDoc.blocks" :key="'block-' + idx">
            <div
              v-if="block.type === 'prose'"
              data-testid="prose-block"
              class="kd:my-4 kd:space-y-3"
              v-html="block.html"
            />

            <Card
              v-else-if="block.type === 'scenario' && getScenario(block.id)"
              :data-testid="'scenario-card-' + block.id"
              class-name="kd:my-6 kd:p-5"
            >
              <div class="kd:mb-3 kd:flex kd:items-center kd:justify-between kd:gap-2">
                <h3 class="kd:m-0 kd:text-base kd:font-semibold kd:text-foreground-default">
                  {{ block.title || getScenario(block.id).title }}
                </h3>
                <a
                  :href="'/vue3/scenarios/' + block.id"
                  :data-testid="'fullscreen-link-' + block.id"
                  class="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
                >Buka layar penuh</a>
              </div>

              <div
                :data-testid="'demo-box-' + block.id"
                class="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-6"
              >
                <component :is="getScenario(block.id).component" />
              </div>

              <div
                :data-testid="'scenario-meta-' + block.id"
                :data-lines="getScenario(block.id).lineCount"
                :data-props="getScenario(block.id).propCount"
                class="kd:mt-3 kd:flex kd:items-center kd:justify-between kd:text-xs kd:text-foreground-muted"
              >
                <span>Sumber: <code>{{ getScenario(block.id).relPath }}</code></span>
                <span>
                  {{ getScenario(block.id).lineCount }} baris · {{ getScenario(block.id).propCount }} props
                </span>
              </div>

              <pre
                :data-testid="'code-block-' + block.id"
                class="kd:mt-2 kd:overflow-x-auto kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-muted kd:p-4 kd:text-xs kd:text-foreground-default"
              ><code>{{ getScenario(block.id).code }}</code></pre>
            </Card>

            <section
              v-else-if="block.type === 'api'"
              :data-testid="'api-block-' + block.component"
              class="kd:my-6 kd:space-y-2"
            >
              <Table :caption="'Referensi API ' + block.component" data-testid="api-table">
                <thead>
                  <TableHeaderRow>
                    <TableHeaderCell>Prop</TableHeaderCell>
                    <TableHeaderCell>Tipe</TableHeaderCell>
                    <TableHeaderCell>Default</TableHeaderCell>
                    <TableHeaderCell>Deskripsi</TableHeaderCell>
                  </TableHeaderRow>
                </thead>
                <tbody>
                  <TableBodyRow v-for="prop in getApiRows(block.component)" :key="prop.name">
                    <TableBodyCell><code>{{ prop.name }}</code></TableBodyCell>
                    <TableBodyCell><code>{{ prop.type }}</code></TableBodyCell>
                    <TableBodyCell><code>{{ prop.default ?? prop.defaultValue ?? '—' }}</code></TableBodyCell>
                    <TableBodyCell>{{ prop.description }}</TableBodyCell>
                  </TableBodyRow>
                </tbody>
              </Table>
            </section>

            <section
              v-else-if="block.type === 'keyboard'"
              :data-testid="'keyboard-block-' + (block.component || activeDoc.slug)"
              class="kd:my-6 kd:space-y-2"
            >
              <Table caption="Interaksi Keyboard" data-testid="keyboard-table">
                <thead>
                  <TableHeaderRow>
                    <TableHeaderCell>Tombol</TableHeaderCell>
                    <TableHeaderCell>Perilaku</TableHeaderCell>
                    <TableHeaderCell>Pengujian</TableHeaderCell>
                  </TableHeaderRow>
                </thead>
                <tbody>
                  <TableBodyRow
                    v-for="(row, rIdx) in getKeyboardRows(block.component)"
                    :key="'kb-' + rIdx"
                  >
                    <TableBodyCell><code>{{ formatKeys(row.keys ?? row.key) }}</code></TableBodyCell>
                    <TableBodyCell>{{ row.description }}</TableBodyCell>
                    <TableBodyCell><code>{{ row.test }}</code></TableBodyCell>
                  </TableBodyRow>
                </tbody>
              </Table>
            </section>

            <section
              v-else-if="block.type === 'status'"
              :data-testid="'status-block-' + (block.component || activeDoc.slug)"
              class="kd:my-6 kd:space-y-2"
            >
              <Table
                v-if="getStatusEntries(block.component)"
                caption="Status Pengujian E2E"
                data-testid="status-table"
              >
                <thead>
                  <TableHeaderRow>
                    <TableHeaderCell>Skenario Uji</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                  </TableHeaderRow>
                </thead>
                <tbody>
                  <TableBodyRow
                    v-for="entry in getStatusEntries(block.component)"
                    :key="entry.title"
                  >
                    <TableBodyCell>{{ entry.title }}</TableBodyCell>
                    <TableBodyCell>
                      <Badge :variant="entry.status === 'passed' ? 'success' : 'destructive'">
                        {{ entry.status }}
                      </Badge>
                    </TableBodyCell>
                  </TableBodyRow>
                </tbody>
              </Table>
              <Card v-else data-testid="status-untested">
                <div class="kd:flex kd:items-center kd:justify-between kd:gap-2">
                  <span class="kd:text-sm kd:text-foreground-muted">Status pengujian e2e (Vue 3)</span>
                  <Badge variant="secondary">belum diuji</Badge>
                </div>
              </Card>
            </section>
          </template>
        </div>
      </main>
    </div>
  </div>
</template>
