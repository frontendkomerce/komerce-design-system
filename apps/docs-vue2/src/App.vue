<script>
import { Badge, Card, CardHeader, Divider } from '@komerce-design/vue2';
import { DOCS_INDEX, DOCS_PAGES } from 'virtual:docs-content';
import { FRAMEWORKS, SCENARIO_MAP, parseRoute, slugifyId } from './router';
import ComponentPage from './components/ComponentPage.vue';
import ProbeHostileView from './probe-v0/ProbeHostileView.vue';

export default {
  name: 'DocsVue2App',
  components: { Badge, Card, CardHeader, Divider, ComponentPage, ProbeHostileView },
  data() {
    return {
      fw: 'vue2',
      frameworks: FRAMEWORKS,
      docsIndex: DOCS_INDEX,
      docsPages: DOCS_PAGES,
      route: parseRoute(window.location.pathname),
      onPopState: null,
    };
  },
  computed: {
    groupedSidebar() {
      const sorted = [...this.docsIndex].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      const groups = [];
      const byFamily = new Map();
      for (const entry of sorted) {
        const family = entry.family || 'Komponen';
        if (!byFamily.has(family)) {
          const list = [];
          byFamily.set(family, list);
          groups.push({ family, familySlug: slugifyId(family), entries: list });
        }
        byFamily.get(family).push(entry);
      }
      return groups;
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
    this.onPopState = () => {
      this.route = parseRoute(window.location.pathname);
    };
    window.addEventListener('popstate', this.onPopState);
  },
  beforeDestroy() {
    if (this.onPopState) window.removeEventListener('popstate', this.onPopState);
  },
  methods: {
    handleNavigate(href, event) {
      if (
        !event ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      if (href.startsWith('/vue2/') || href === '/vue2') {
        event.preventDefault();
        window.history.pushState({}, '', href);
        this.route = parseRoute(window.location.pathname);
        window.scrollTo(0, 0);
      }
    },
  },
};
</script>

<template>
  <ProbeHostileView v-if="route.mode === 'probe'" :mode="route.probeMode" />

  <div v-else-if="route.mode === 'fullscreen'" data-testid="fullscreen-scenario-root" class="kd:p-8">
    <component :is="activeScenario.component" v-if="activeScenario" />
    <p v-else data-testid="scenario-not-found" class="kd:text-sm kd:text-foreground-muted">
      Skenario tidak ditemukan: <code>{{ route.scenarioId }}</code>
    </p>
  </div>

  <div v-else class="kd:min-h-screen kd:bg-background-default kd:text-foreground-default">
    <header
      data-testid="docs-header"
      class="kd:sticky kd:top-0 kd:z-10 kd:border-b kd:border-border-default kd:bg-background-default kd:px-6 kd:py-3"
    >
      <div class="kd:mx-auto kd:flex kd:max-w-5xl kd:items-center kd:justify-between kd:gap-4">
        <div class="kd:flex kd:items-center kd:gap-3">
          <a
            href="/vue2/"
            data-testid="docs-title"
            class="kd:text-base kd:font-bold kd:text-foreground-default kd:no-underline"
            @click="handleNavigate('/vue2/', $event)"
          >Komerce Design System</a>
          <Badge variant="secondary">
            <span data-testid="active-framework-badge">{{ fw }}</span>
          </Badge>
        </div>

        <nav aria-label="Pilih Framework" data-testid="fw-toggle" class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
          <a
            v-for="item in frameworks"
            :key="item.id"
            :href="'/' + item.id + '/' + (route.subpath || '')"
            :data-testid="'fw-link-' + item.id"
            :data-framework="item.id"
            :data-active="item.id === fw ? 'true' : 'false'"
            :aria-current="item.id === fw ? 'page' : undefined"
            :class="
              item.id === fw
                ? 'kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
                : 'kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
            "
          >{{ item.label }}</a>
        </nav>
      </div>
    </header>

    <div class="kd:mx-auto kd:flex kd:max-w-5xl">
      <nav
        data-testid="docs-sidebar"
        aria-label="Navigasi Komponen"
        class="kd:w-60 kd:shrink-0 kd:border-r kd:border-border-default kd:bg-background-default kd:p-4"
      >
        <div class="kd:mb-3">
          <a
            href="/vue2/"
            data-testid="sidebar-home-link"
            :class="
              route.mode === 'home'
                ? 'kd:block kd:rounded-kd-md kd:bg-secondary-default kd:px-3 kd:py-2 kd:text-xs kd:font-semibold kd:text-foreground-default kd:no-underline'
                : 'kd:block kd:rounded-kd-md kd:px-3 kd:py-2 kd:text-xs kd:font-medium kd:text-foreground-muted kd:no-underline kd:hover:bg-background-muted'
            "
            @click="handleNavigate('/vue2/', $event)"
          >Beranda</a>
        </div>

        <Divider orientation="horizontal" />

        <div
          v-for="group in groupedSidebar"
          :key="group.family"
          :data-testid="'sidebar-family-' + group.familySlug"
          class="kd:mt-4"
        >
          <div class="kd:mb-1 kd:px-3 kd:text-xs kd:font-semibold kd:text-foreground-muted">
            {{ group.family }}
          </div>
          <div class="kd:flex kd:flex-col kd:gap-1">
            <a
              v-for="item in group.entries"
              :key="item.slug"
              :href="'/vue2/components/' + item.slug"
              :data-testid="'sidebar-link-' + item.slug"
              :data-active="route.slug === item.slug ? 'true' : 'false'"
              :aria-current="route.slug === item.slug ? 'page' : undefined"
              :class="
                route.slug === item.slug
                  ? 'kd:block kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-2 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
                  : 'kd:block kd:rounded-kd-md kd:px-3 kd:py-2 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
              "
              @click="handleNavigate('/vue2/components/' + item.slug, $event)"
            >{{ item.title }}</a>
          </div>
        </div>
      </nav>

      <main data-testid="docs-main" class="kd:min-w-0 kd:flex-1 kd:px-6 kd:py-8">
        <div v-if="route.mode === 'home'" data-testid="docs-home" class="kd:space-y-6">
          <div>
            <div class="kd:mb-2 kd:flex kd:items-center kd:gap-2">
              <Badge variant="primary">Vue 2.7</Badge>
              <Badge variant="outline">Kontrak CSS V0 (prefix kd:)</Badge>
            </div>
            <h1 class="kd:m-0 kd:text-2xl kd:font-bold kd:text-foreground-default">
              Dokumentasi Komponen Komerce Design System (Vue 2.7)
            </h1>
            <p class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
              Aplikasi dokumentasi native untuk paket <code>@komerce-design/vue2</code>. Seluruh skenario
              dirender langsung di runtime Vue 2.7 tanpa <code>iframe</code>, memakai kode sumber asli dari
              <code>src/scenarios/</code> dan paket hasil build <code>library/vue2</code>.
            </p>
          </div>

          <Divider orientation="horizontal" />

          <section aria-label="Daftar Komponen">
            <h2 class="kd:mb-4 kd:text-xl kd:font-semibold kd:text-foreground-default">
              Daftar Komponen Terverifikasi
            </h2>
            <div class="kd:grid kd:grid-cols-1 kd:gap-4">
              <Card v-for="item in docsIndex" :key="item.slug" class-name="kd:p-4">
                <div class="kd:flex kd:items-center kd:justify-between kd:gap-4">
                  <CardHeader :title="item.title" :subtitle="item.family" />
                  <a
                    :href="'/vue2/components/' + item.slug"
                    :data-testid="'home-component-link-' + item.slug"
                    class="kd:rounded-kd-md kd:bg-primary-default kd:px-4 kd:py-2 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline"
                    @click="handleNavigate('/vue2/components/' + item.slug, $event)"
                  >Lihat Dokumentasi</a>
                </div>
              </Card>
            </div>
          </section>
        </div>

        <ComponentPage v-else-if="activePage" :page="activePage" @navigate="handleNavigate" />

        <div v-else data-testid="page-not-found" class="kd:py-12">
          <h1 class="kd:text-xl kd:font-bold">Halaman Tidak Ditemukan</h1>
          <p class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
            Komponen <code>{{ route.slug }}</code> belum dimigrasi ke dokumentasi baru.
          </p>
        </div>
      </main>
    </div>
  </div>
</template>
