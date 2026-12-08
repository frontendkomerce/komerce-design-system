<script lang="ts">
  import { Button, createTabsState } from '@km-design-system/svelte';

  const TABS = [
    { id: 'ringkasan', label: 'Ringkasan', detail: 'Ringkasan harian: 240 paket siap dijemput kurir.' },
    { id: 'manifest', label: 'Manifest', detail: 'Manifest kurir: 3 jadwal pickup sore pukul 16:00 WIB.' },
    { id: 'klaim', label: 'Klaim & Retur', detail: 'Klaim & Retur: 2 pengajuan klaim sedang diverifikasi.' },
  ];

  let activeId = $state('ringkasan');
  let tabsState = $derived(
    createTabsState({
      tabs: TABS,
      activeId,
      onSelect: (id) => {
        activeId = id;
      },
    })
  );

  function nextTab() {
    const idx = TABS.findIndex((t) => t.id === activeId);
    activeId = TABS[(idx + 1) % TABS.length].id;
  }
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
    <div
      {...tabsState.getTabListProps()}
      aria-label="Navigasi headless createTabsState"
      class="kd:inline-flex kd:h-9 kd:items-center kd:rounded-kd-xl kd:bg-background-muted kd:p-0.5"
      onkeydown={(e) => tabsState.getTabListProps().onKeyDown(e)}
    >
      {#each TABS as t (t.id)}
        <button
          type="button"
          {...tabsState.getTabTriggerProps(t.id)}
          class="kd:inline-flex kd:h-7 kd:items-center kd:rounded-kd-lg kd:px-2.5 kd:py-1 kd:text-sm kd:font-medium {tabsState.activeId === t.id ? 'kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default kd:shadow-sm' : 'kd:text-foreground-muted'}"
          onclick={() => tabsState.getTabTriggerProps(t.id).onClick()}
        >
          {t.label}
        </button>
      {/each}
    </div>
    <Button size="small" variant="outline" onClick={nextTab}>
      Tab Berikutnya
    </Button>
  </div>
  {#each TABS as t (t.id)}
    <div
      {...tabsState.getTabPanelProps(t.id)}
      class="kd:rounded-kd-lg kd:border kd:border-border-default kd:p-3 kd:text-sm"
    >
      {t.detail}
    </div>
  {/each}
  <span data-testid="tabs-headless-active" class="kd:text-xs kd:text-foreground-muted">
    Controlled activeId: {tabsState.activeId}
  </span>
</div>
