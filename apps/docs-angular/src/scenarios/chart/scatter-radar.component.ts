import { Component, OnDestroy } from '@angular/core';
import {
  ChartModule,
  ChartRadarModule,
  ChartScatterModule,
  TooltipModule,
  createTooltipController,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-chart-scatter-radar',
  standalone: true,
  imports: [ChartModule, ChartScatterModule, ChartRadarModule, TooltipModule],
  template: `
    <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <kd-chart title="Korelasi Volume vs SLA (Scatter)" description="Sebaran koordinat performa gudang">
        <kd-chart-scatter
          [yTicks]="[100, 75, 50, 25, 0]"
          [xTicks]="[0, 25, 50, 75, 100]"
          [data]="scatterData"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-scatter>
      </kd-chart>
      <kd-chart title="Profil Performa Kurir (Radar)" description="Perbandingan multi-dimensi antar mitra">
        <kd-chart-radar
          [seriesNames]="['Mitra Utama', 'Rata-rata']"
          [data]="radarData"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-radar>
      </kd-chart>
      <kd-tooltip
        [open]="snap.open"
        [anchor]="snap.anchor"
        [text]="snap.text"
        [position]="snap.position"
        (onOpenChange)="!$event && tip.hide()"
      ></kd-tooltip>
    </div>
  `,
})
export class ChartScatterRadarScenarioComponent implements OnDestroy {
  tip = createTooltipController({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  scatterData = [
    { label: 'Gudang A', x: 20, y: 45, series: 0 },
    { label: 'Gudang B', x: 55, y: 72, series: 0 },
    { label: 'Gudang C', x: 82, y: 88, series: 1 },
    { label: 'Gudang D', x: 38, y: 30, series: 1 },
  ];

  radarData = [
    { label: 'Kecepatan', values: [85, 70] },
    { label: 'Akurasi', values: [90, 75] },
    { label: 'Biaya', values: [70, 85] },
    { label: 'Jangkauan', values: [80, 65] },
    { label: 'SLA', values: [88, 78] },
  ];

  ngOnDestroy(): void {
    this.unsub();
  }
}
export default ChartScatterRadarScenarioComponent;
