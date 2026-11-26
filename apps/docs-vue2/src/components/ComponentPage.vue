<script>
import { Badge } from '@komerce-design/vue2';
import {
  bindTocScrollSpy,
  buildComponentToc,
  getStatusEntries,
  toAnchorId,
} from '@komerce-design/docs-content/shell';
import { SCENARIO_MAP } from '../router';
import ScenarioCard from './ScenarioCard.vue';

export default {
  name: 'DocsVue2ComponentPage',
  components: { Badge, ScenarioCard },
  props: {
    page: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      activeTocId: '',
      stopTocSpy: null,
    };
  },
  computed: {
    tocItems() {
      return buildComponentToc(this.page, SCENARIO_MAP);
    },
  },
  watch: {
    tocItems: {
      immediate: true,
      handler() {
        this.$nextTick(() => this.resetTocSpy());
      },
    },
  },
  beforeDestroy() {
    if (this.stopTocSpy) this.stopTocSpy();
  },
  methods: {
    anchorId(prefix, val) {
      return toAnchorId(prefix, val);
    },
    resetTocSpy() {
      if (this.stopTocSpy) this.stopTocSpy();
      this.activeTocId = this.tocItems[0] ? this.tocItems[0].id : '';
      this.stopTocSpy = bindTocScrollSpy(this.tocItems, (id) => {
        this.activeTocId = id;
      });
    },
    getScenario(id) {
      return SCENARIO_MAP[id] || null;
    },
    statusEntries(statusObj) {
      return getStatusEntries(statusObj);
    },
    forwardNavigate(href, event) {
      this.$emit('navigate', href, event);
    },
  },
};
</script>

<template>
  <div class="docs-guide-shell">
    <article :data-testid="'component-page-' + page.slug" class="docs-page">
      <div class="docs-meta-row">
        <Badge variant="secondary">{{ page.family }}</Badge>
        <a
          v-if="page.apg"
          :href="page.apg"
          target="_blank"
          rel="noreferrer"
          data-testid="apg-link"
          class="docs-apg-link"
        >
          Spesifikasi WAI-ARIA APG
        </a>
      </div>

      <template v-for="(block, idx) in page.blocks">
        <div
          v-if="block.type === 'prose' && block.html"
          :key="'prose-' + idx"
          data-testid="prose-block"
          class="docs-prose"
          v-html="block.html"
        />

        <ScenarioCard
          v-else-if="block.type === 'scenario' && block.id && getScenario(block.id)"
          :key="'scenario-' + block.id + '-' + idx"
          :scenario="getScenario(block.id)"
          :custom-title="block.title || ''"
          :description-html="block.descriptionHtml || ''"
          :code-html="block.codeHtml || ''"
          @navigate="forwardNavigate"
        />

        <section
          v-else-if="block.type === 'api'"
          :id="anchorId('api', block.component || page.slug)"
          :key="'api-' + (block.component || idx)"
          :data-testid="'api-block-' + (block.component || page.slug)"
          class="docs-section"
        >
          <h4 v-if="page.slug === 'table'" class="docs-section-title">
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
                <tbody :data-testid="'api-table-' + (block.component || page.slug)">
                  <tr
                    v-for="row in block.rows || []"
                    :key="row.name"
                    :data-testid="'api-row-' + row.name"
                  >
                    <td><code>{{ row.name }}</code></td>
                    <td><code>{{ row.type }}</code></td>
                    <td><code>{{ row.default }}</code></td>
                    <td>{{ row.description }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section
          v-else-if="block.type === 'keyboard'"
          :id="anchorId('keyboard', block.component || page.slug)"
          :key="'keyboard-' + (block.component || idx)"
          :data-testid="'keyboard-block-' + (block.component || page.slug)"
          class="docs-section"
        >
          <h2 v-if="page.slug !== 'table'" class="docs-section-title">Interaksi Keyboard</h2>
          <div class="docs-table-wrap">
            <div class="docs-table-scroll">
              <table data-testid="keyboard-table" class="docs-table">
                <thead>
                  <tr>
                    <th>Tombol</th>
                    <th>Perilaku</th>
                    <th v-if="page.slug !== 'table'">Pengujian</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(row, rIdx) in block.rows || []"
                    :key="'kb-' + rIdx"
                    :data-testid="'keyboard-row-' + rIdx"
                  >
                    <td><code>{{ row.keys }}</code></td>
                    <td>{{ row.description }}</td>
                    <td v-if="page.slug !== 'table'"><code>{{ row.test }}</code></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section
          v-else-if="block.type === 'status'"
          :id="anchorId('status', block.component || page.slug)"
          :key="'status-' + (block.component || idx)"
          :data-testid="'status-block-' + (block.component || page.slug)"
          class="docs-section"
        >
          <h2 class="docs-section-title">Status Verifikasi E2E (Vue 2.7)</h2>
          <div class="docs-status-card">
            <div data-testid="status-block">
              <div v-if="statusEntries(block.status).length > 0" class="docs-table-wrap">
                <div class="docs-table-scroll">
                  <table data-testid="status-table" class="docs-table">
                    <thead>
                      <tr>
                        <th>Kasus Uji</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="entry in statusEntries(block.status)" :key="entry.title">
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
                  <code class="docs-inline-code">dist/status/vue2.json</code>.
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
</template>
