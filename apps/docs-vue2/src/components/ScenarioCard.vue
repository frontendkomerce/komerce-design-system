<script>
import { toAnchorId, withDocsBase } from '@km-design-system/docs-content/shell';

export default {
  name: 'DocsVue2ScenarioCard',
  props: {
    scenario: {
      type: Object,
      required: true,
    },
    customTitle: {
      type: String,
      default: '',
    },
    descriptionHtml: {
      type: String,
      default: '',
    },
    codeHtml: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      codeExpanded: false,
      copied: false,
    };
  },
  computed: {
    anchorId() {
      return toAnchorId('scenario', this.scenario.id);
    },
    fullscreenHref() {
      return withDocsBase('/vue2/scenarios/' + this.scenario.id);
    },
  },
  methods: {
    onNavigate(href, event) {
      this.$emit('navigate', href, event);
    },
    toggleCode() {
      this.codeExpanded = !this.codeExpanded;
    },
    copyCode() {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(this.scenario.code);
        this.copied = true;
        setTimeout(() => {
          this.copied = false;
        }, 1400);
      }
    },
  },
};
</script>

<template>
  <section :id="anchorId" :data-testid="'scenario-card-' + scenario.id" class="docs-scenario-card">
    <div class="docs-scenario-header">
      <div class="docs-scenario-title-group">
        <h3 class="docs-scenario-title">{{ customTitle || scenario.title }}</h3>
      </div>

      <a
        :href="fullscreenHref"
        :data-testid="'fullscreen-link-' + scenario.id"
        class="docs-fullscreen-link"
        @click="onNavigate(fullscreenHref, $event)"
      >
        Buka layar penuh
      </a>
    </div>

    <div
      v-if="descriptionHtml"
      class="docs-prose docs-scenario-desc"
      v-html="descriptionHtml"
    />

    <div :data-testid="'demo-box-' + scenario.id" class="docs-demo-box">
      <component :is="scenario.component" />
    </div>

    <div class="docs-code-wrap">
      <div class="docs-code-toolbar">
        <div class="docs-code-source">
          Sumber: <code class="docs-inline-code">{{ scenario.relPath }}</code>
        </div>
        <div class="docs-code-actions">
          <button type="button" class="docs-code-toggle-btn" @click="copyCode">
            {{ copied ? 'Tersalin!' : 'Salin' }}
          </button>
          <button
            type="button"
            :aria-expanded="codeExpanded ? 'true' : 'false'"
            :data-testid="'code-toggle-' + scenario.id"
            class="docs-code-toggle-btn"
            @click="toggleCode"
          >
            {{ codeExpanded ? 'Sembunyikan Kode' : 'Tampilkan Kode' }}
          </button>
        </div>
      </div>
      <div
        v-if="codeExpanded && codeHtml"
        :data-testid="'code-block-' + scenario.id"
        class="docs-code-card"
        v-html="codeHtml"
      />
      <pre
        v-else-if="codeExpanded"
        :data-testid="'code-block-' + scenario.id"
        class="docs-code-block"
      ><code>{{ scenario.code }}</code></pre>
    </div>
  </section>
</template>
