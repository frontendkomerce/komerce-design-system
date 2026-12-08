import { Component, OnDestroy } from '@angular/core';
import {
  ChartLegendItemModule,
  ChartLegendModule,
  ChartModule,
  ChartPieModule,
  TooltipModule,
  createTooltipController,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-chart-pie-donut',
  standalone: true,
  imports: [ChartModule, ChartPieModule, ChartLegendModule, ChartLegendItemModule, TooltipModule],
  template: `
    <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <kd-chart title="Donut Chart" description="Proporsi layanan dengan label total di tengah">
        <kd-chart-pie
          [innerRadius]="30"
          centerLabel="45.2K"
          [data]="pieData"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-pie>
        <kd-chart-legend>
          <kd-chart-legend-item colorClass="kd:bg-chart-series-1">Express</kd-chart-legend-item>
          <kd-chart-legend-item colorClass="kd:bg-chart-series-2">Reguler</kd-chart-legend-item>
          <kd-chart-legend-item colorClass="kd:bg-chart-series-3">Kargo</kd-chart-legend-item>
          <kd-chart-legend-item colorClass="kd:bg-chart-series-4">Instan</kd-chart-legend-item>
        </kd-chart-legend>
      </kd-chart>
      <kd-chart title="Pie Chart" description="Lingkaran penuh (innerRadius = 0)">
        <kd-chart-pie [innerRadius]="0" [data]="pieData" (onPointHover)="tip.handlePointHover($event)"></kd-chart-pie>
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
export class ChartPieDonutScenarioComponent implements OnDestroy {
  tip = createTooltipController({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  pieData = [
    { label: 'Express', value: 45 },
    { label: 'Reguler', value: 30 },
    { label: 'Kargo', value: 15 },
    { label: 'Instan', value: 10 },
  ];

  ngOnDestroy(): void {
    this.unsub();
  }
}
export default ChartPieDonutScenarioComponent;
