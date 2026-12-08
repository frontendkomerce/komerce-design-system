<script setup>
import { computed, ref } from 'vue';
import { Button, createTabsState } from '@km-design-system/vue3';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', detail: 'Ringkasan harian: 240 paket siap dijemput kurir.' },
  { id: 'manifest', label: 'Manifest', detail: 'Manifest kurir: 3 jadwal pickup sore pukul 16:00 WIB.' },
  { id: 'klaim', label: 'Klaim & Retur', detail: 'Klaim & Retur: 2 pengajuan klaim sedang diverifikasi.' },
];

const activeId = ref('ringkasan');
const tabsState = computed(() =>
  createTabsState({
    tabs: TABS,
    activeId: activeId.value,
    onSelect: (id) => {
      activeId.value = id;
    },
  })
);

function nextTab() {
  const idx = TABS.findIndex((t) => t.id === activeId.value);
  activeId.value = TABS[(idx + 1) % TABS.length].id;
}
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
      <div
        v-bind="tabsState.getTabListProps()"
        aria-label="Navigasi headless createTabsState"
        class="kd:inline-flex kd:h-9 kd:items-center kd:rounded-kd-xl kd:bg-background-muted kd:p-0.5"
        @keydown="tabsState.getTabListProps().onKeyDown($event)"
      >
        <button
          v-for="t in TABS"
          :key="t.id"
          type="button"
          v-bind="tabsState.getTabTriggerProps(t.id)"
          :class="[
            'kd:inline-flex kd:h-7 kd:items-center kd:rounded-kd-lg kd:px-2.5 kd:py-1 kd:text-sm kd:font-medium',
            tabsState.activeId === t.id
              ? 'kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default kd:shadow-sm'
              : 'kd:text-foreground-muted',
          ]"
          @click="tabsState.getTabTriggerProps(t.id).onClick()"
        >
          {{ t.label }}
        </button>
      </div>
      <Button size="small" variant="outline" @click="nextTab">
        Tab Berikutnya
      </Button>
    </div>
    <div
      v-for="t in TABS"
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
