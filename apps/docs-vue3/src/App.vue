<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import {
  Badge,
  Divider,
} from '@komerce-design/vue3';
import {
  FRAMEWORKS,
  TOP_NAV_LINKS,
  applyDocsTheme,
  bindTocScrollSpy,
  buildComponentToc,
  formatKeyboardKeys,
  getFrameworkHref,
  getFrameworkLabel,
  getInitialTheme,
  getStatusEntries as normalizeStatusEntries,
  groupSidebarItems,
  isSpaNavigationEvent,
  parseDocsRoute,
  toAnchorId,
} from '@komerce-design/docs-content/shell';
import docsData from 'virtual:docs-content-vue3';
import { SCENARIO_MAP } from './scenarios/registry.js';

const fw = 'vue3';
const frameworks = FRAMEWORKS;
const topNavLinks = TOP_NAV_LINKS;
const currentFrameworkLabel = getFrameworkLabel(fw);
const route = ref(parseDocsRoute(fw, window.location.pathname));
const theme = ref(getInitialTheme());
const collapsedCodeMap = ref({});
const copiedCodeId = ref('');
const activeTocId = ref('');
let stopTocSpy = null;

function isCodeExpanded(id) {
  if (String(id || '').startsWith('table/')) {
    return Boolean(collapsedCodeMap.value[id]);
  }
  return !collapsedCodeMap.value[id];
}

function toggleCode(id) {
  collapsedCodeMap.value = {
    ...collapsedCodeMap.value,
    [id]: !collapsedCodeMap.value[id],
  };
}

function copyScenarioCode(id, code) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code);
    copiedCodeId.value = id;
    setTimeout(() => {
      if (copiedCodeId.value === id) copiedCodeId.value = '';
    }, 1400);
  }
}

function toggleTheme() {
  theme.value = applyDocsTheme(theme.value === 'dark' ? 'light' : 'dark');
}

function onPopState() {
  route.value = parseDocsRoute(fw, window.location.pathname);
}

const sidebarGroups = computed(() => groupSidebarItems(docsData.indexList || []));

const activeDoc = computed(() => {
  if (route.value.mode !== 'component' || !route.value.slug) return null;
  return docsData.components[route.value.slug] || null;
});

const tocItems = computed(() => buildComponentToc(activeDoc.value, SCENARIO_MAP));

function resetTocSpy() {
  if (stopTocSpy) stopTocSpy();
  activeTocId.value = tocItems.value[0]?.id || '';
  stopTocSpy = bindTocScrollSpy(tocItems.value, (id) => {
    activeTocId.value = id;
  });
}

watch(tocItems, () => {
  setTimeout(resetTocSpy, 0);
});

onMounted(() => {
  applyDocsTheme(theme.value);
  window.addEventListener('popstate', onPopState);
  resetTocSpy();
});
onBeforeUnmount(() => {
  window.removeEventListener('popstate', onPopState);
  if (stopTocSpy) stopTocSpy();
});

function getScenario(id) {
  return SCENARIO_MAP[id] || null;
}

function handleFrameworkChange(targetFw) {
  if (!targetFw || targetFw === fw) return;
  window.location.assign(getFrameworkHref(targetFw, route.value.subpath));
}

function handleNavigate(href, event) {
  if (!isSpaNavigationEvent(event)) return;
  if (href.startsWith('/vue3/') || href === '/vue3') {
    event.preventDefault();
    window.history.pushState({}, '', href);
    route.value = parseDocsRoute(fw, window.location.pathname);
    window.scrollTo(0, 0);
  }
}

function getApiRows(componentName) {
  return docsData.apiTables[componentName] || [];
}

function getKeyboardRows(slug) {
  const key = String(slug || activeDoc.value?.slug || '').toLowerCase();
  return docsData.keyboardTables[key] || [];
}

function getStatusEntries(slug) {
  const key = String(slug || activeDoc.value?.slug || '').toLowerCase();
  const raw = docsData.statusMap?.[key] || docsData.statusMap?.[slug];
  return normalizeStatusEntries(raw);
}
</script>

<template>
  <div
    v-if="route.mode === 'fullscreen'"
    data-testid="fullscreen-scenario-root"
    class="docs-fullscreen-root"
  >
    <component
      :is="getScenario(route.scenarioId).component"
      v-if="getScenario(route.scenarioId)"
    />
    <p v-else data-testid="scenario-not-found">
      Skenario tidak ditemukan: <code class="docs-inline-code">{{ route.scenarioId }}</code>
    </p>
  </div>

  <div v-else class="docs-shell">
    <header data-testid="docs-header" class="docs-header">
      <div class="docs-header-inner">
        <div class="docs-brand-group">
          <a
            href="/"
            data-testid="docs-title"
            class="docs-brand-link"
          >Komerce Design System</a>
          <select
            id="fw-select"
            data-testid="fw-select"
            aria-label="Pilih Framework"
            :value="fw"
            class="docs-fw-native-select"
            @change="handleFrameworkChange($event.target.value)"
          >
            <option v-for="item in frameworks" :key="item.id" :value="item.id">
              {{ item.label }}
            </option>
          </select>
        </div>
        <nav aria-label="Dokumentasi Detail" class="docs-header-right">
          <a
            v-for="link in topNavLinks"
            :key="link.slug"
            :href="link.href"
            class="docs-picker-pill-link"
          >{{ link.label }}</a>
          <button
            type="button"
            data-testid="theme-toggle"
            aria-label="Ganti tema gelap atau terang"
            class="docs-theme-toggle"
            @click="toggleTheme"
          >
            <span>{{ theme === 'dark' ? '☀️' : '🌙' }}</span>
            <span>{{ theme === 'dark' ? 'Terang' : 'Gelap' }}</span>
          </button>
        </nav>
      </div>
    </header>

    <div class="docs-layout-grid">
      <nav
        data-testid="docs-sidebar"
        aria-label="Navigasi Komponen"
        class="docs-sidebar"
      >
        <div class="docs-sidebar-home">
          <a
            href="/vue3/"
            data-testid="sidebar-home-link"
            :class="
              route.mode === 'home'
                ? 'docs-nav-link docs-nav-link--home-active'
                : 'docs-nav-link docs-nav-link--muted'
            "
            @click="handleNavigate('/vue3/', $event)"
          >Beranda</a>
        </div>

        <Divider orientation="horizontal" />

        <div
          v-for="group in sidebarGroups"
          :key="group.family"
          :data-testid="'sidebar-family-' + group.familySlug"
          class="docs-sidebar-family"
        >
          <div class="docs-sidebar-family-title">{{ group.family }}</div>
          <div class="docs-sidebar-list">
            <a
              v-for="item in group.entries"
              :key="item.slug"
              :href="'/vue3/components/' + item.slug"
              :data-testid="'sidebar-link-' + item.slug"
              :data-active="route.slug === item.slug ? 'true' : 'false'"
              :aria-current="route.slug === item.slug ? 'page' : undefined"
              :class="route.slug === item.slug ? 'docs-nav-link docs-nav-link--active' : 'docs-nav-link'"
              @click="handleNavigate('/vue3/components/' + item.slug, $event)"
            >{{ item.title }}</a>
          </div>
        </div>
      </nav>

      <main data-testid="docs-main" class="docs-main">
        <div v-if="route.mode === 'home'" data-testid="docs-home" class="docs-page">
          <section class="docs-hero">
            <div class="docs-meta-row">
              <Badge variant="primary">Vue 3</Badge>
              <Badge variant="outline">Kontrak CSS V0 (prefix kd:)</Badge>
            </div>
            <h1 class="docs-home-title">
              Komerce Design System untuk Vue 3
            </h1>
            <p class="docs-home-lead">
              Dokumentasi interaktif yang dijalankan langsung di runtime Vue 3 tanpa
              <code class="docs-inline-code">iframe</code>. Setiap contoh kode dibaca langsung dari
              skenario asli dan diuji dengan paket hasil build
              <code class="docs-inline-code">@komerce-design/vue3</code>.
            </p>
            <div class="docs-hero-actions">
              <a
                :href="'/vue3/components/' + (docsData.indexList?.[0]?.slug || 'button')"
                class="docs-home-cta"
                @click="handleNavigate('/vue3/components/' + (docsData.indexList?.[0]?.slug || 'button'), $event)"
              >Mulai dari {{ docsData.indexList?.[0]?.title || 'Button' }} →</a>
              <code class="docs-install-pill">pnpm add @komerce-design/vue3</code>
              <a href="/guides/getting-started" class="docs-fullscreen-link">Setup Registry GitLab →</a>
            </div>
          </section>

          <section class="docs-pillars-grid" aria-label="Keunggulan Komerce Design System">
            <div class="docs-pillar-card">
              <div class="docs-pillar-title">Satu Sumber, 5 Framework</div>
              <div class="docs-pillar-desc">
                Paket idiomatik untuk React, Vue 3, Vue 2.7, Svelte 5, dan Angular 14 dengan perilaku serta API yang konsisten.
              </div>
            </div>
            <div class="docs-pillar-card">
              <div class="docs-pillar-title">CSS Terisolasi & Zero-Setup</div>
              <div class="docs-pillar-desc">
                Cukup satu impor <code class="docs-inline-code">styles.css</code> berprefiks <code class="docs-inline-code">kd:</code> — aman di aplikasi Bootstrap maupun Tailwind lama.
              </div>
            </div>
            <div class="docs-pillar-card">
              <div class="docs-pillar-title">Aksesibilitas & Headless Core</div>
              <div class="docs-pillar-desc">
                Patuh WAI-ARIA APG untuk fokus & keyboard, dilengkapi controller headless untuk Form, Table, Chart, dan Date.
              </div>
            </div>
          </section>

          <section aria-label="Daftar Komponen" class="docs-section">
            <h2 class="docs-section-title">Daftar Komponen Terverifikasi</h2>
            <div class="docs-home-grid">
              <div v-for="item in docsData.indexList || []" :key="item.slug" class="docs-home-card">
                <div>
                  <div class="docs-home-card-title">{{ item.title }}</div>
                  <div class="docs-home-card-family">{{ item.family }}</div>
                </div>
                <a
                  :href="'/vue3/components/' + item.slug"
                  :data-testid="'home-component-link-' + item.slug"
                  class="docs-home-cta"
                  @click="handleNavigate('/vue3/components/' + item.slug, $event)"
                >Lihat Dokumentasi →</a>
              </div>
            </div>
          </section>
        </div>

        <div v-else-if="activeDoc" class="docs-guide-shell">
          <article
            :data-testid="'component-page-' + activeDoc.slug"
            class="docs-page"
          >
            <div class="docs-meta-row">
              <Badge variant="secondary">{{ activeDoc.family }}</Badge>
              <a
                v-if="activeDoc.apg"
                :href="activeDoc.apg"
                data-testid="apg-link"
                target="_blank"
                rel="noreferrer"
                class="docs-apg-link"
              >Spesifikasi WAI-ARIA APG</a>
            </div>

            <template v-for="(block, idx) in activeDoc.blocks" :key="'block-' + idx">
              <div
                v-if="block.type === 'prose' && block.html"
                data-testid="prose-block"
                class="docs-prose"
                v-html="block.html"
              />

              <section
                v-else-if="block.type === 'scenario' && block.id && getScenario(block.id)"
                :id="toAnchorId('scenario', block.id)"
                :data-testid="'scenario-card-' + block.id"
                class="docs-scenario-card"
              >
                <div class="docs-scenario-header">
                  <div class="docs-scenario-title-group">
                    <h3 class="docs-scenario-title">
                      {{ block.title || getScenario(block.id).title }}
                    </h3>
                    <Badge v-if="!String(block.id).startsWith('table/')" variant="secondary">
                      <span
                        :data-testid="'scenario-meta-' + block.id"
                        :data-lines="getScenario(block.id).lineCount"
                        :data-props="getScenario(block.id).propCount"
                      >
                        {{ getScenario(block.id).lineCount }} baris · {{ getScenario(block.id).propCount }} props
                      </span>
                    </Badge>
                  </div>

                  <a
                    :href="'/vue3/scenarios/' + block.id"
                    :data-testid="'fullscreen-link-' + block.id"
                    class="docs-fullscreen-link"
                    @click="handleNavigate('/vue3/scenarios/' + block.id, $event)"
                  >Buka layar penuh</a>
                </div>

                <div
                  v-if="block.descriptionHtml"
                  class="docs-prose docs-scenario-desc"
                  v-html="block.descriptionHtml"
                />

                <div :data-testid="'demo-box-' + block.id" class="docs-demo-box">
                  <component :is="getScenario(block.id).component" />
                </div>

                <div class="docs-code-wrap">
                  <div class="docs-code-toolbar">
                    <div class="docs-code-source">
                      Sumber: <code class="docs-inline-code">{{ getScenario(block.id).relPath }}</code>
                    </div>
                    <div class="docs-code-actions">
                      <button
                        type="button"
                        class="docs-code-toggle-btn"
                        @click="copyScenarioCode(block.id, getScenario(block.id).code)"
                      >{{ copiedCodeId === block.id ? 'Tersalin!' : 'Salin' }}</button>
                      <button
                        type="button"
                        :aria-expanded="isCodeExpanded(block.id)"
                        :data-testid="'code-toggle-' + block.id"
                        class="docs-code-toggle-btn"
                        @click="toggleCode(block.id)"
                      >{{ isCodeExpanded(block.id) ? 'Sembunyikan Kode' : 'Tampilkan Kode' }}</button>
                    </div>
                  </div>
                  <div
                    v-if="isCodeExpanded(block.id) && block.codeHtml"
                    :data-testid="'code-block-' + block.id"
                    class="docs-code-card"
                    v-html="block.codeHtml"
                  />
                  <pre
                    v-else-if="isCodeExpanded(block.id)"
                    :data-testid="'code-block-' + block.id"
                    class="docs-code-block"
                  ><code>{{ getScenario(block.id).code }}</code></pre>
                </div>
              </section>

              <section
                v-else-if="block.type === 'api'"
                :id="toAnchorId('api', block.component || activeDoc.slug)"
                :data-testid="'api-block-' + (block.component || activeDoc.slug)"
                class="docs-section"
              >
                <h4 v-if="activeDoc.slug === 'table'" class="docs-section-title">
                  <code class="docs-inline-code">{{ block.component }}</code>
                </h4>
                <h2 v-else class="docs-section-title">
                  Referensi API — <code class="docs-inline-code">{{ block.component }}</code>
                </h2>
                <div class="docs-table-wrap">
                  <div class="docs-table-scroll">
                    <table data-testid="api-table" class="docs-table">
                      <thead>
                        <tr>
                          <th>Prop</th>
                          <th>Tipe</th>
                          <th>Default</th>
                          <th>Deskripsi</th>
                        </tr>
                      </thead>
                      <tbody :data-testid="'api-table-' + (block.component || activeDoc.slug)">
                        <tr
                          v-for="prop in getApiRows(block.component)"
                          :key="prop.name"
                          :data-testid="'api-row-' + prop.name"
                        >
                          <td><code>{{ prop.name }}</code></td>
                          <td><code>{{ prop.type }}</code></td>
                          <td><code>{{ prop.default ?? prop.defaultValue ?? '—' }}</code></td>
                          <td>{{ prop.description }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              <section
                v-else-if="block.type === 'keyboard'"
                :id="toAnchorId('keyboard', block.component || activeDoc.slug)"
                :data-testid="'keyboard-block-' + (block.component || activeDoc.slug)"
                class="docs-section"
              >
                <h2 v-if="activeDoc.slug !== 'table'" class="docs-section-title">Interaksi Keyboard</h2>
                <div class="docs-table-wrap">
                  <div class="docs-table-scroll">
                    <table data-testid="keyboard-table" class="docs-table">
                      <thead>
                        <tr>
                          <th>Tombol</th>
                          <th>Perilaku</th>
                          <th v-if="activeDoc.slug !== 'table'">Pengujian</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="(row, rIdx) in getKeyboardRows(block.component)"
                          :key="'kb-' + rIdx"
                          :data-testid="'keyboard-row-' + rIdx"
                        >
                          <td><code>{{ formatKeyboardKeys(row.keys ?? row.key) }}</code></td>
                          <td>{{ row.description }}</td>
                          <td v-if="activeDoc.slug !== 'table'"><code>{{ row.test }}</code></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              <section
                v-else-if="block.type === 'status'"
                :id="toAnchorId('status', block.component || activeDoc.slug)"
                :data-testid="'status-block-' + (block.component || activeDoc.slug)"
                class="docs-section"
              >
                <h2 class="docs-section-title">Status Verifikasi E2E (Vue 3)</h2>
                <div class="docs-status-card">
                  <div data-testid="status-block">
                    <div v-if="getStatusEntries(block.component).length > 0" class="docs-table-wrap">
                      <div class="docs-table-scroll">
                        <table data-testid="status-table" class="docs-table">
                          <thead>
                            <tr>
                              <th>Kasus Uji</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="entry in getStatusEntries(block.component)" :key="entry.title">
                              <td>{{ entry.title }}</td>
                              <td>
                                <Badge :variant="entry.status === 'passed' ? 'success' : 'destructive'">
                                  {{ entry.status }}
                                </Badge>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div v-else class="docs-status-empty">
                      <Badge variant="outline">
                        <span data-testid="status-untested">belum diuji</span>
                      </Badge>
                      <span>
                        Laporan E2E Playwright untuk komponen ini belum tersedia di
                        <code class="docs-inline-code">dist/status/vue3.json</code>.
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </template>
          </article>

          <aside v-if="tocItems.length > 0" class="docs-guide-toc" aria-label="Di Halaman Ini">
            <div class="docs-guide-toc-title">Di Halaman Ini</div>
            <nav class="docs-guide-toc-list">
              <a
                v-for="item in tocItems"
                :key="item.id"
                :href="'#' + item.id"
                :class="activeTocId === item.id ? 'docs-guide-toc-link is-active' : 'docs-guide-toc-link'"
                @click="activeTocId = item.id"
              >{{ item.text }}</a>
            </nav>
          </aside>
        </div>

        <div v-else data-testid="page-not-found" class="docs-not-found">
          <h1>Halaman Tidak Ditemukan</h1>
          <p>
            Komponen <code class="docs-inline-code">{{ route.slug }}</code> belum dimigrasi ke dokumentasi baru.
          </p>
        </div>
      </main>
    </div>
  </div>
</template>
