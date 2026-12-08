import React, { useState } from 'react';
import { Button, createTabsState } from '@km-design-system/react';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', detail: 'Ringkasan harian: 240 paket siap dijemput kurir.' },
  { id: 'manifest', label: 'Manifest', detail: 'Manifest kurir: 3 jadwal pickup sore pukul 16:00 WIB.' },
  { id: 'klaim', label: 'Klaim & Retur', detail: 'Klaim & Retur: 2 pengajuan klaim sedang diverifikasi.' },
];

export default function ReactTabsHeadlessStateScenario() {
  const [activeId, setActiveId] = useState('ringkasan');
  const tabsState = createTabsState({
    tabs: TABS,
    activeId,
    onSelect: setActiveId,
  });

  const nextTab = () => {
    const idx = TABS.findIndex((t) => t.id === activeId);
    setActiveId(TABS[(idx + 1) % TABS.length].id);
  };

  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <div
          {...tabsState.getTabListProps()}
          aria-label="Navigasi headless createTabsState"
          className="kd:inline-flex kd:h-9 kd:items-center kd:rounded-kd-xl kd:bg-background-muted kd:p-0.5"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              {...tabsState.getTabTriggerProps(t.id)}
              className={`kd:inline-flex kd:h-7 kd:items-center kd:rounded-kd-lg kd:px-2.5 kd:py-1 kd:text-sm kd:font-medium ${
                tabsState.activeId === t.id
                  ? 'kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default kd:shadow-sm'
                  : 'kd:text-foreground-muted'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Button size="small" variant="outline" onClick={nextTab}>
          Tab Berikutnya
        </Button>
      </div>
      {TABS.map((t) => (
        <div
          key={t.id}
          {...tabsState.getTabPanelProps(t.id)}
          className="kd:rounded-kd-lg kd:border kd:border-border-default kd:p-3 kd:text-sm"
        >
          {t.detail}
        </div>
      ))}
      <span data-testid="tabs-headless-active" className="kd:text-xs kd:text-foreground-muted">
        Controlled activeId: {tabsState.activeId}
      </span>
    </div>
  );
}
