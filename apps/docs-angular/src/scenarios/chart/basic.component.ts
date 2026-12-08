import { Component, OnDestroy } from '@angular/core';
import {
  ChartBarModule,
  ChartLegendItemModule,
  ChartLegendModule,
  ChartModule,
  TooltipModule,
  createTooltipController,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-chart-basic',
  standalone: true,
  imports: [ChartModule, ChartBarModule, ChartLegendModule, ChartLegendItemModule, TooltipModule],
  template: `
    <kd-chart title="Ringkasan Pengiriman" description="Jumlah paket harian minggu ini">
      <kd-chart-bar
        [yTicks]="[200, 150, 100, 50, 0]"
        [maxValue]="200"
        [data]="data"
        (onPointHover)="tip.handlePointHover($event)"
      ></kd-chart-bar>
      <kd-tooltip
        [open]="snap.open"
        [anchor]="snap.anchor"
        [text]="snap.text"
        [position]="snap.position"
        (onOpenChange)="!$event && tip.hide()"
      ></kd-tooltip>
      <kd-chart-legend>
        <kd-chart-legend-item colorClass="kd:bg-chart-series-1">Paket Terkirim</kd-chart-legend-item>
      </kd-chart-legend>
    </kd-chart>
  `,
})
export class ChartBasicScenarioComponent implements OnDestroy {
  tip = createTooltipController({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  data = [
    { label: 'Sen', value: 120 },
    { label: 'Sel', value: 90 },
    { label: 'Rab', value: 165 },
    { label: 'Kam', value: 110 },
    { label: 'Jum', value: 150 },
  ];

  ngOnDestroy(): void {
    this.unsub();
  }
}
export default ChartBasicScenarioComponent;
