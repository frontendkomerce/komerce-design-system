import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import {
  ChartLegendItemModule,
  ChartLegendModule,
  ChartLineModule,
  ChartModule,
  TooltipModule,
  createTooltipController,
  toggleListItem,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-chart-line-area',
  standalone: true,
  imports: [CommonModule, ChartModule, ChartLineModule, ChartLegendModule, ChartLegendItemModule, TooltipModule],
  template: `
    <kd-chart title="Tren Pendapatan Bulanan" description="Klik item legenda untuk menyembunyikan atau menampilkan seri">
      <kd-chart-legend>
        <kd-chart-legend-item
          *ngFor="let s of series; let idx = index"
          [color]="s.color"
          [interactive]="true"
          [active]="!mutedSeries.includes(idx)"
          (onClick)="toggleSeries(idx)"
        >
          {{ s.name }}
        </kd-chart-legend-item>
      </kd-chart-legend>
      <kd-chart-line
        [area]="true"
        [areaGradient]="true"
        [smooth]="true"
        [showDataLabels]="true"
        [seriesNames]="seriesNames"
        [seriesColors]="seriesColors"
        [mutedSeries]="mutedSeries"
        [data]="data"
        (onPointHover)="tip.handlePointHover($event)"
      ></kd-chart-line>
      <kd-tooltip
        [open]="snap.open"
        [anchor]="snap.anchor"
        [text]="snap.text"
        [position]="snap.position"
        (onOpenChange)="!$event && tip.hide()"
      ></kd-tooltip>
    </kd-chart>
  `,
})
export class ChartLineAreaScenarioComponent implements OnDestroy {
  tip = createTooltipController({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  mutedSeries: number[] = [];
  series = [
    { name: 'Pendapatan', color: '#08A0F7' },
    { name: 'Target', color: '#10B981' },
  ];
  seriesNames = this.series.map((s) => s.name);
  seriesColors = this.series.map((s) => s.color);
  data = [
    { label: 'Jan', values: [120, 100] },
    { label: 'Feb', values: [145, 115] },
    { label: 'Mar', values: [132, 130] },
    { label: 'Apr', values: [178, 145] },
    { label: 'Mei', values: [195, 160] },
  ];

  toggleSeries(idx: number): void {
    this.mutedSeries = toggleListItem(this.mutedSeries, idx);
  }

  ngOnDestroy(): void {
    this.unsub();
  }
}
export default ChartLineAreaScenarioComponent;
