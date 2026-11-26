<script>
import { Button, createTabsState } from '@komerce-design/vue2';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', detail: 'Ringkasan harian: 240 paket siap dijemput kurir.' },
  { id: 'manifest', label: 'Manifest', detail: 'Manifest kurir: 3 jadwal pickup sore pukul 16:00 WIB.' },
  { id: 'klaim', label: 'Klaim & Retur', detail: 'Klaim & Retur: 2 pengajuan klaim sedang diverifikasi.' },
];

export default {
  name: 'Vue2TabsHeadlessStateScenario',
  components: { Button },
  data() {
    return {
      tabs: TABS,
      activeId: 'ringkasan',
    };
  },
  computed: {
    tabsState() {
      return createTabsState({
        tabs: this.tabs,
        activeId: this.activeId,
        onSelect: (id) => {
          this.activeId = id;
        },
      });
    },
  },
  methods: {
    nextTab() {
      const idx = this.tabs.findIndex((t) => t.id === this.activeId);
      this.activeId = this.tabs[(idx + 1) % this.tabs.length].id;
    },
    onTabListKeyDown(event) {
      this.tabsState.getTabListProps().onKeyDown(event);
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
      <div
        role="tablist"
        aria-label="Navigasi headless createTabsState"
        class="kd:inline-flex kd:h-9 kd:items-center kd:rounded-kd-xl kd:bg-background-muted kd:p-0.5"
        @keydown="onTabListKeyDown"
      >
        <button
          v-for="t in tabs"
          :key="t.id"
          type="button"
          v-bind="tabsState.getTabTriggerProps(t.id)"
          :class="[
            'kd:inline-flex kd:h-7 kd:items-center kd:rounded-kd-lg kd:px-2.5 kd:py-1 kd:text-sm kd:font-medium',
            tabsState.activeId === t.id
              ? 'kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default kd:shadow-sm'
              : 'kd:text-foreground-muted',
          ]"
          @click="activeId = t.id"
        >
          {{ t.label }}
        </button>
      </div>
      <Button size="small" variant="outline" :on-click="nextTab">
        Tab Berikutnya
      </Button>
    </div>
    <div
      v-for="t in tabs"
      :key="t.id"
      v-bind="tabsState.getTabPanelProps(t.id)"
      class="kd:rounded-kd-lg kd:border kd:border-border-default kd:p-3 kd:text-sm"
    >
      {{ t.detail }}
    </div>
    <span data-testid="tabs-headless-active" class="kd:text-xs kd:text-foreground-muted">
      Controlled activeId: {{ tabsState.activeId }}
    </span>
  </div>
</template>
