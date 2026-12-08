import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule, createTabsState } from '@km-design-system/angular';

@Component({
  selector: 'scenario-tabs-headless-state',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <div
          role="tablist"
          aria-label="Navigasi headless createTabsState"
          class="kd:inline-flex kd:h-9 kd:items-center kd:rounded-kd-xl kd:bg-background-muted kd:p-0.5"
          (keydown)="onTabListKeyDown($event)"
        >
          <button
            *ngFor="let t of tabs"
            type="button"
            role="tab"
            [id]="'tab-' + t.id"
            [attr.aria-selected]="tabsState.activeId === t.id"
            [attr.aria-controls]="'panel-' + t.id"
            [tabIndex]="tabsState.activeId === t.id ? 0 : -1"
            [class]="
              'kd:inline-flex kd:h-7 kd:items-center kd:rounded-kd-lg kd:px-2.5 kd:py-1 kd:text-sm kd:font-medium ' +
              (tabsState.activeId === t.id
                ? 'kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default kd:shadow-sm'
                : 'kd:text-foreground-muted')
            "
            (click)="selectTab(t.id)"
          >
            {{ t.label }}
          </button>
        </div>
        <kd-button size="small" variant="outline" (onClick)="nextTab()">
          Tab Berikutnya
        </kd-button>
      </div>
      <div
        *ngFor="let t of tabs"
        role="tabpanel"
        [id]="'panel-' + t.id"
        [attr.aria-labelledby]="'tab-' + t.id"
        tabIndex="0"
        [hidden]="tabsState.activeId !== t.id"
        class="kd:rounded-kd-lg kd:border kd:border-border-default kd:p-3 kd:text-sm"
      >
        {{ t.detail }}
      </div>
      <span data-testid="tabs-headless-active" class="kd:text-xs kd:text-foreground-muted">
        Controlled activeId: {{ tabsState.activeId }}
      </span>
    </div>
  `,
})
export class TabsHeadlessStateScenarioComponent {
  tabs = [
    { id: 'ringkasan', label: 'Ringkasan', detail: 'Ringkasan harian: 240 paket siap dijemput kurir.' },
    { id: 'manifest', label: 'Manifest', detail: 'Manifest kurir: 3 jadwal pickup sore pukul 16:00 WIB.' },
    { id: 'klaim', label: 'Klaim & Retur', detail: 'Klaim & Retur: 2 pengajuan klaim sedang diverifikasi.' },
  ];
  activeId = 'ringkasan';
  tabsState = this.buildState();

  buildState() {
    return createTabsState({
      tabs: this.tabs,
      activeId: this.activeId,
      onSelect: (id) => this.selectTab(id),
    });
  }

  selectTab(id: string) {
    this.activeId = id;
    this.tabsState = this.buildState();
  }

  nextTab() {
    const idx = this.tabs.findIndex((t) => t.id === this.activeId);
    this.selectTab(this.tabs[(idx + 1) % this.tabs.length].id);
  }

  onTabListKeyDown(event: KeyboardEvent) {
    this.tabsState.getTabListProps().onKeyDown(event);
  }
}
export default TabsHeadlessStateScenarioComponent;
