<script>
import { Badge, Card } from '@komerce-design/vue2';
import { SCENARIO_MAP } from '../router';
import ScenarioCard from './ScenarioCard.vue';

export default {
  name: 'DocsVue2ComponentPage',
  components: { Badge, Card, ScenarioCard },
  props: {
    page: {
      type: Object,
      required: true,
    },
  },
  methods: {
    getScenario(id) {
      return SCENARIO_MAP[id] || null;
    },
    hasStatusEntries(statusObj) {
      return Boolean(statusObj && typeof statusObj === 'object' && Object.keys(statusObj).length > 0);
    },
    statusEntries(statusObj) {
      if (!this.hasStatusEntries(statusObj)) return [];
      return Object.entries(statusObj).map(([title, result]) => ({ title, result }));
    },
    forwardNavigate(href, event) {
      this.$emit('navigate', href, event);
    },
  },
};
</script>

<template>
  <article :data-testid="'component-page-' + page.slug" class="kd:space-y-6">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
      <Badge variant="secondary">{{ page.family }}</Badge>
      <a
        v-if="page.apg"
        :href="page.apg"
        target="_blank"
        rel="noreferrer"
        data-testid="apg-link"
        class="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
      >
        Spesifikasi WAI-ARIA APG
      </a>
    </div>

    <template v-for="(block, idx) in page.blocks">
      <div
        v-if="block.type === 'prose' && block.html"
        :key="'prose-' + idx"
        data-testid="prose-block"
        class="kd:my-4 kd:space-y-3"
        v-html="block.html"
      />

      <ScenarioCard
        v-else-if="block.type === 'scenario' && block.id && getScenario(block.id)"
        :key="'scenario-' + block.id + '-' + idx"
        :scenario="getScenario(block.id)"
        :custom-title="block.title || ''"
        @navigate="forwardNavigate"
      />

      <section
        v-else-if="block.type === 'api'"
        :key="'api-' + (block.component || idx)"
        :data-testid="'api-block-' + (block.component || page.slug)"
        class="kd:my-6"
      >
        <h2 class="kd:mb-3 kd:text-xl kd:font-semibold kd:text-foreground-default">
          Referensi API — <code>{{ block.component }}</code>
        </h2>
        <Card class-name="kd:p-0 kd:overflow-x-auto">
          <table data-testid="api-table" class="kd:w-full kd:border-collapse kd:text-sm">
            <thead>
              <tr class="kd:border-b kd:border-border-default kd:bg-background-muted">
                <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Prop</th>
                <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Tipe</th>
                <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Default</th>
                <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Deskripsi</th>
              </tr>
            </thead>
            <tbody :data-testid="'api-table-' + (block.component || page.slug)">
              <tr
                v-for="row in block.rows || []"
                :key="row.name"
                :data-testid="'api-row-' + row.name"
                class="kd:border-b kd:border-border-default"
              >
                <td class="kd:px-4 kd:py-3 kd:font-medium"><code>{{ row.name }}</code></td>
                <td class="kd:px-4 kd:py-3 kd:text-xs"><code>{{ row.type }}</code></td>
                <td class="kd:px-4 kd:py-3 kd:text-xs"><code>{{ row.default }}</code></td>
                <td class="kd:px-4 kd:py-3">{{ row.description }}</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </section>

      <section
        v-else-if="block.type === 'keyboard'"
        :key="'keyboard-' + (block.component || idx)"
        :data-testid="'keyboard-block-' + (block.component || page.slug)"
        class="kd:my-6"
      >
        <h2 class="kd:mb-3 kd:text-xl kd:font-semibold kd:text-foreground-default">
          Interaksi Keyboard
        </h2>
        <Card class-name="kd:p-0 kd:overflow-x-auto">
          <table data-testid="keyboard-table" class="kd:w-full kd:border-collapse kd:text-sm">
            <thead>
              <tr class="kd:border-b kd:border-border-default kd:bg-background-muted">
                <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Tombol</th>
                <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Perilaku</th>
                <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Pengujian</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(row, rIdx) in block.rows || []"
                :key="'kb-' + rIdx"
                :data-testid="'keyboard-row-' + rIdx"
                class="kd:border-b kd:border-border-default"
              >
                <td class="kd:px-4 kd:py-3 kd:font-medium"><code>{{ row.keys }}</code></td>
                <td class="kd:px-4 kd:py-3">{{ row.description }}</td>
                <td class="kd:px-4 kd:py-3 kd:text-xs"><code>{{ row.test }}</code></td>
              </tr>
            </tbody>
          </table>
        </Card>
      </section>

      <section
        v-else-if="block.type === 'status'"
        :key="'status-' + (block.component || idx)"
        :data-testid="'status-block-' + (block.component || page.slug)"
        class="kd:my-6"
      >
        <h2 class="kd:mb-3 kd:text-xl kd:font-semibold kd:text-foreground-default">
          Status Verifikasi E2E (Vue 2.7)
        </h2>
        <Card class-name="kd:p-4">
          <div data-testid="status-block">
            <table
              v-if="hasStatusEntries(block.status)"
              data-testid="status-table"
              class="kd:w-full kd:border-collapse kd:text-sm"
            >
              <thead>
                <tr class="kd:border-b kd:border-border-default kd:bg-background-muted">
                  <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Kasus Uji</th>
                  <th class="kd:px-4 kd:py-3 kd:text-left kd:font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="item in statusEntries(block.status)"
                  :key="item.title"
                  class="kd:border-b kd:border-border-default"
                >
                  <td class="kd:px-4 kd:py-3">{{ item.title }}</td>
                  <td class="kd:px-4 kd:py-3">
                    <Badge :variant="item.result === 'passed' ? 'success' : 'destructive'">
                      {{ item.result }}
                    </Badge>
                  </td>
                </tr>
              </tbody>
            </table>

            <div v-else class="kd:flex kd:items-center kd:gap-2">
              <Badge variant="outline">
                <span data-testid="status-untested">belum diuji</span>
              </Badge>
              <span class="kd:text-xs kd:text-foreground-muted">
                Laporan E2E Playwright untuk komponen ini belum tersedia di <code>dist/status/vue2.json</code>.
              </span>
            </div>
          </div>
        </Card>
      </section>
    </template>
  </article>
</template>
