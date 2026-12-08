<script>
import { Badge, Divider } from '@km-design-system/vue2';
import {
  FRAMEWORKS,
  applyDocsTheme,
  getFrameworkHref,
  getFrameworkLabel,
  getInitialTheme,
  getTopNavLinks,
  groupSidebarItems,
  isFrameworkHref,
  isSpaNavigationEvent,
  parseDocsRoute,
  withDocsBase,
} from '@km-design-system/docs-content/shell';
import { DOCS_INDEX, DOCS_PAGES } from 'virtual:docs-content';
import { SCENARIO_MAP } from './router';
import ComponentPage from './components/ComponentPage.vue';
import ProbeHostileView from './probe-v0/ProbeHostileView.vue';

export default {
  name: 'DocsVue2App',
  components: { Badge, Divider, ComponentPage, ProbeHostileView },
  data() {
    const fw = 'vue2';
    return {
      fw,
      currentFrameworkLabel: getFrameworkLabel(fw),
      frameworks: FRAMEWORKS,
      topNavLinks: getTopNavLinks(),
      docsIndex: DOCS_INDEX,
      docsPages: DOCS_PAGES,
      route: parseDocsRoute(fw, window.location.pathname),
      theme: getInitialTheme(),
      onPopState: null,
    };
  },
  computed: {
    groupedSidebar() {
      return groupSidebarItems(this.docsIndex);
    },
    activePage() {
      if (this.route.mode !== 'component' || !this.route.slug) return null;
      return this.docsPages[this.route.slug] || null;
    },
    activeScenario() {
      if (this.route.mode !== 'fullscreen' || !this.route.scenarioId) return null;
      return SCENARIO_MAP[this.route.scenarioId] || null;
    },
  },
  mounted() {
    applyDocsTheme(this.theme);
    this.onPopState = () => {
      this.route = parseDocsRoute(this.fw, window.location.pathname);
    };
    window.addEventListener('popstate', this.onPopState);
  },
  beforeDestroy() {
    if (this.onPopState) window.removeEventListener('popstate', this.onPopState);
  },
  methods: {
    withBase(href) {
      return withDocsBase(href);
    },
    toggleTheme() {
      this.theme = applyDocsTheme(this.theme === 'dark' ? 'light' : 'dark');
    },
    handleFrameworkChange(targetFw) {
      if (!targetFw || targetFw === this.fw) return;
      window.location.assign(getFrameworkHref(targetFw, this.route.subpath));
    },
    handleNavigate(href, event) {
      if (!isSpaNavigationEvent(event)) return;
      if (isFrameworkHref(this.fw, href)) {
        event.preventDefault();
        window.history.pushState({}, '', href);
        this.route = parseDocsRoute(this.fw, window.location.pathname);
        window.scrollTo(0, 0);
      }
    },
  },
};
</script>

<template>
  <ProbeHostileView v-if="route.mode === 'probe'" :mode="route.probeMode" />

  <div v-else-if="route.mode === 'fullscreen'" data-testid="fullscreen-scenario-root" class="docs-fullscreen-root">
    <component :is="activeScenario.component" v-if="activeScenario" />
    <p v-else data-testid="scenario-not-found">
      Skenario tidak ditemukan: <code class="docs-inline-code">{{ route.scenarioId }}</code>
    </p>
  </div>

  <div v-else class="docs-shell">
    <header data-testid="docs-header" class="docs-header">
      <div class="docs-header-inner">
        <div class="docs-brand-group">
          <a
            :href="withBase('/')"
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
            :href="withBase('/vue2/')"
            data-testid="sidebar-home-link"
            :class="
              route.mode === 'home'
                ? 'docs-nav-link docs-nav-link--home-active'
                : 'docs-nav-link docs-nav-link--muted'
            "
            @click="handleNavigate(withBase('/vue2/'), $event)"
          >Beranda</a>
        </div>

        <Divider orientation="horizontal" />

        <div
          v-for="group in groupedSidebar"
          :key="group.family"
          :data-testid="'sidebar-family-' + group.familySlug"
          class="docs-sidebar-family"
        >
          <div class="docs-sidebar-family-title">{{ group.family }}</div>
          <div class="docs-sidebar-list">
            <a
              v-for="item in group.entries"
              :key="item.slug"
              :href="withBase('/vue2/components/' + item.slug)"
              :data-testid="'sidebar-link-' + item.slug"
              :data-active="route.slug === item.slug ? 'true' : 'false'"
              :aria-current="route.slug === item.slug ? 'page' : undefined"
              :class="route.slug === item.slug ? 'docs-nav-link docs-nav-link--active' : 'docs-nav-link'"
              @click="handleNavigate(withBase('/vue2/components/' + item.slug), $event)"
            >{{ item.title }}</a>
          </div>
        </div>
      </nav>

      <main data-testid="docs-main" class="docs-main">
        <div v-if="route.mode === 'home'" data-testid="docs-home" class="docs-page">
          <section class="docs-hero">
            <div class="docs-meta-row">
              <Badge variant="primary">Vue 2.7</Badge>
              <Badge variant="outline">Kontrak CSS V0 (prefix kd:)</Badge>
            </div>
            <h1 class="docs-home-title">
              Komerce Design System untuk Vue 2.7
            </h1>
            <p class="docs-home-lead">
              Dokumentasi interaktif yang dijalankan langsung di runtime Vue 2.7 tanpa
              <code class="docs-inline-code">iframe</code>. Setiap contoh kode dibaca langsung dari
              skenario asli dan diuji dengan paket hasil build
              <code class="docs-inline-code">@km-design-system/vue2</code>.
            </p>
            <div class="docs-hero-actions">
              <a
                :href="withBase('/vue2/components/' + (docsIndex[0] ? docsIndex[0].slug : 'button'))"
                class="docs-home-cta"
                @click="handleNavigate(withBase('/vue2/components/' + (docsIndex[0] ? docsIndex[0].slug : 'button')), $event)"
              >Mulai dari {{ docsIndex[0] ? docsIndex[0].title : 'Button' }} →</a>
              <code class="docs-install-pill">pnpm add @km-design-system/vue2</code>
              <a :href="withBase('/guides/getting-started')" class="docs-fullscreen-link">Panduan Instalasi →</a>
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
              <div v-for="item in docsIndex" :key="item.slug" class="docs-home-card">
                <div>
                  <div class="docs-home-card-title">{{ item.title }}</div>
                  <div class="docs-home-card-family">{{ item.family }}</div>
                </div>
                <a
                  :href="withBase('/vue2/components/' + item.slug)"
                  :data-testid="'home-component-link-' + item.slug"
                  class="docs-home-cta"
                  @click="handleNavigate(withBase('/vue2/components/' + item.slug), $event)"
                >Lihat Dokumentasi →</a>
              </div>
            </div>
          </section>
        </div>

        <ComponentPage v-else-if="activePage" :page="activePage" @navigate="handleNavigate" />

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
