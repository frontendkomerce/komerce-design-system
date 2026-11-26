import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListModule, ListItemModule, ButtonModule, ListMarkerType } from '@komerce-design/angular';

@Component({
  selector: 'scenario-list-item-markers',
  standalone: true,
  imports: [CommonModule, ListModule, ListItemModule, ButtonModule],
  template: `
    <div data-testid="scenario-list-item-markers" class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
        <kd-button
          *ngFor="let m of modes"
          size="mini"
          [variant]="mode === m.id ? 'primary' : 'outline'"
          (onClick)="setMode(m.id, m.ordered)"
        >
          {{ m.label }}
        </kd-button>
      </div>
      <kd-list [ordered]="isOrdered" gap="sm">
        <kd-list-item
          size="md"
          [markerType]="mode"
          [index]="1"
          [dotTone]="mode === 'check' ? 'success' : 'series-1'"
          value="Step 1"
        >
          Verifikasi alamat penjemputan paket
        </kd-list-item>
        <kd-list-item
          size="md"
          [markerType]="mode"
          [index]="2"
          [dotTone]="mode === 'check' ? 'success' : 'series-1'"
          value="Step 2"
        >
          Pilih layanan ekspedisi &amp; cetak resi
        </kd-list-item>
        <kd-list-item
          size="md"
          [markerType]="mode"
          [index]="3"
          [dotTone]="mode === 'check' ? 'success' : 'series-1'"
          value="Step 3"
        >
          Serahkan paket ke kurir pickup
        </kd-list-item>
      </kd-list>
    </div>
  `,
})
export class ListItemMarkersScenarioComponent {
  mode: ListMarkerType = 'decimal';
  isOrdered = true;
  modes: Array<{ id: ListMarkerType; label: string; ordered: boolean }> = [
    { id: 'decimal', label: '1, 2, 3 (Decimal)', ordered: true },
    { id: 'disc', label: 'Disc (•)', ordered: false },
    { id: 'lower-alpha', label: 'a, b, c (Alpha)', ordered: true },
    { id: 'lower-roman', label: 'i, ii, iii (Roman)', ordered: true },
    { id: 'circle', label: 'Circle (◦)', ordered: false },
    { id: 'square', label: 'Square (▪)', ordered: false },
    { id: 'dash', label: 'Dash (–)', ordered: false },
    { id: 'check', label: 'Check (✓)', ordered: false },
  ];

  setMode(next: ListMarkerType, ordered: boolean) {
    this.mode = next;
    this.isOrdered = ordered;
  }
}
export default ListItemMarkersScenarioComponent;
